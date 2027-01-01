#!/usr/bin/env python3
"""Makes the app a lot smaller without rebuilding the programs it carries.

usage: slim.py <abi> <folder with the published .so files> <yt-dlp file> <output folder>

- ffmpeg comes with every codec there is, and each is its own library. Android refuses to start a program whose libraries
  are missing, so the ones this app never uses are replaced by tiny ones that have the same names and functions but do
  nothing. Everything that is kept is left exactly as it was published.
- Python comes without its tests, text-mode screens and the like.
- All of it, and yt-dlp, goes into two .tar.xz files that the app unpacks the first time it runs. Their names look like
  libraries because that is what Android puts next to the app.
- The part of ONNX Runtime that Java talks to is told to accept the engine that the speech reader brings, so that one
  engine is enough.

Needs clang, lld, readelf and xz (5.4 or newer).
"""
import io, os, re, subprocess, sys, tarfile, tempfile, zipfile
from concurrent.futures import ThreadPoolExecutor

# What the app does with ffmpeg: fetch over https, read any common video, write H.264 and AAC, draw captions.
KEEP = '''libavcodec libavdevice libavfilter libavformat libavutil libpostproc libswresample libswscale libx264 libdav1d
libgnutls libnettle libhogweed libgmp libidn2 libunistring libiconv libxml2 libass libfreetype libharfbuzz libfribidi
libfontconfig libpng16 libbrotlidec libbrotlicommon libz libbz2 liblzma libandroid-glob libandroid libmediandk'''.split()
# Values that are read, not called, before anything is asked of the library.
VALUES = {'x265_max_bit_depth': 8}
# Asked "is this file yours?" about every video. The answer no is an empty text here, not a zero.
TEXTS = {'gme_identify_header'}
# Python without its own tests, text-mode screens, 2-to-3 translator and a library meant for C programmers.
JUNK = re.compile(r'''usr/lib/(quickjs/|engines-3/|lib(ncursesw?|cursesw?|curses|formw?|menuw?|panelw?|tic|tinfo|termcap|readline|history|gdbm|gdbm_compat)\.so
    |python3\.\d+/(lib2to3|idlelib|ensurepip|turtledemo|tkinter|venv|curses|test|__phello__|pydoc_data)/|python3\.\d+/(turtle|this|antigravity)\.py
    |python3\.\d+/lib-dynload/(_test|_ctypes_test|_xxtest|xxlimited|_curses|readline|_gdbm|_dbm|_tkinter)|.*\.(a|h|la|pc)$|.*/__pycache__/)''', re.X)
# For tests on a 64-bit PC: every emptied function reports when it is called.
LOUD = bool(os.environ.get('SLIM_LOUD'))
SAY = 'static void say(const char *m, long n) { long r; __asm__ volatile("syscall" : "=a"(r) : "a"(1L), "D"(2L), "S"(m), "d"(n) : "rcx", "r11", "memory"); }\n'
TARGET = {'arm64-v8a': ('aarch64-linux-android24', ['--arm64']), 'x86_64': ('x86_64-linux-android24', ['--x86']), 'armeabi-v7a': ('armv7a-linux-androideabi24', ['--armthumb'])}


def unzip(path):
    """name -> bytes, or a str for a link"""
    with zipfile.ZipFile(path) as z:
        return {i.filename: z.read(i).decode() if (i.external_attr >> 16) & 0o170000 == 0o120000 else z.read(i) for i in z.infolist() if not i.is_dir()}

def elf(path, *what): return subprocess.run(['readelf', *what, '-W', path], capture_output=True, text=True, check=True).stdout
def links(path): d = elf(path, '-d'); return re.findall(r'\(NEEDED\).*\[(.*?)\]', d), (re.findall(r'\(SONAME\).*\[(.*?)\]', d) or [os.path.basename(path)])[0]
def symbols(path):
    """(name, type, size, defined) of everything a library offers or asks for"""
    for l in elf(path, '--dyn-syms').splitlines():
        p = l.split()
        if len(p) >= 8 and p[0].endswith(':') and p[4] in ('GLOBAL', 'WEAK'): yield p[7].split('@')[0], p[3], int(p[2], 0), p[6] != 'UND'

def slim_ffmpeg(pack, programs, target, tmp):
    files = {}                                                 # what the linker looks for -> real file
    for n, b in pack.items():
        if isinstance(b, bytes) and '.so' in n and n.count('/') == 2: p = os.path.join(tmp, os.path.basename(n)); open(p, 'wb').write(b); files[links(p)[1]] = p
    real, empty, todo = {}, set(), [n for p in programs for n in links(p)[0]]
    while todo:
        n = todo.pop()
        if n in real or n in empty or n not in files: continue   # the rest comes from Python's part or from Android
        if re.split(r'\.so|-2\.0', n)[0] in KEEP: real[n] = files[n]; todo += links(files[n])[0]
        else: empty.add(n)
    wanted = {s for p in [*real.values(), *programs] for s, _, _, here in symbols(p) if not here}
    def stub(n):
        have = {s: (t, size) for s, t, size, here in symbols(files[n]) if here and s in wanted}; c = os.path.join(tmp, n + '.c'); o = os.path.join(tmp, 'stub-' + n)
        with open(c, 'w') as f:
            if LOUD: f.write(SAY)
            for s, (t, size) in sorted(have.items()):
                if s in VALUES: f.write(f'int {s} = {VALUES[s]};\n')
                elif t == 'OBJECT': f.write(f'__attribute__((aligned(16))) char {s}[{max(size, 8)}];\n')
                else: f.write(f'{"const char *" if s in TEXTS else "long "}{s}(void) {{ {f"say({chr(34)}EMPTIED {s}{chr(92)}n{chr(34)}, {len(s) + 9});" if LOUD else ""} return {chr(34) * 2 if s in TEXTS else 0}; }}\n')
        subprocess.run(['clang', f'--target={target}', '-Os', '-w', '-fno-builtin', '-ffreestanding', '-fPIC', '-shared', '-nostdlib', '-fuse-ld=lld', '-s', f'-Wl,-soname,{n}', '-Wl,-z,max-page-size=16384', '-Wl,--hash-style=gnu', '-Wl,--build-id=none', '-o', o, c], check=True)
        return n, open(o, 'rb').read(), len(have)
    with ThreadPoolExecutor() as e: stubs = list(e.map(stub, sorted(empty)))
    out = {f'usr/lib/{n}': open(p, 'rb').read() for n, p in real.items()}; out.update({f'usr/lib/{n}': b for n, b, _ in stubs})
    offered = {s for p in out if (q := os.path.join(tmp, 'chk')) and open(q, 'wb').write(out[p]) for s, _, _, here in symbols(q) if here}
    known = {s for n, b in pack.items() if isinstance(b, bytes) and '.so' in n and n.count('/') == 2 for s, _, _, here in symbols(os.path.join(tmp, os.path.basename(n))) if here}
    lost = (wanted & known) - offered
    if lost: sys.exit(f'these would be missing: {sorted(lost)[:20]}')
    print(f'ffmpeg: {len(real)} libraries kept, {len(stubs)} emptied ({sum(c for _, _, c in stubs)} functions), {len(files) - len(real) - len(stubs)} left out')
    return out

def slim_python(pack, tmp):
    out = {n: b for n, b in pack.items() if not JUNK.match(n)}; asked = set()
    for n, b in out.items():
        if isinstance(b, bytes) and b[:4] == b'\x7fELF': p = os.path.join(tmp, 'py'); open(p, 'wb').write(b); asked |= set(links(p)[0])
    # Of the several names a library goes by, only those that something asks for.
    out = {n: b for n, b in out.items() if not (isinstance(b, str) and re.fullmatch(r'usr/lib/lib[^/]*', n)) or os.path.basename(n) in asked}
    print(f'python: {len(out)} of {len(pack)} files kept'); return out

def pack_xz(files, out, *filters):
    b = io.BytesIO()
    with tarfile.open(fileobj=b, mode='w', format=tarfile.GNU_FORMAT) as t:          # alike things next to each other pack better
        for n, v in sorted(files.items(), key=lambda x: (os.path.splitext(x[0])[1], os.path.dirname(x[0]), x[0])):
            i = tarfile.TarInfo(n); i.mode = 0o644
            if isinstance(v, str): i.type = tarfile.SYMTYPE; i.linkname = v; t.addfile(i)
            else: i.size = len(v); t.addfile(i, io.BytesIO(v))
    raw = b.getvalue(); small = subprocess.run(['xz', '-c', '-T1', '--check=crc32', *filters], input=raw, capture_output=True, check=True).stdout
    open(out, 'wb').write(small); print(f'{os.path.basename(out)}: {len(raw) / 1e6:.1f} MB, packed {len(small) / 1e6:.2f} MB')

def accept(path, old, new):
    """Makes a library ask for version [new] of another one instead of [old]. Both names have the same length."""
    def code(s):                                               # the checksum that the linker compares first
        r = 0
        for c in s.encode(): r = (r << 4) + c; g = r & 0xf0000000; r = (r ^ (g >> 24)) & ~g & 0xffffffff
        return r.to_bytes(4, 'little')
    b = open(path, 'rb').read(); pairs = [(old.encode() + b'\0', new.encode() + b'\0'), (code(old), code(new))]
    if len(old) != len(new) or any(b.count(x) != 1 for x, _ in pairs): sys.exit(f'{path} is not the file that was expected')
    for x, y in pairs: b = b.replace(x, y)
    return b

def main():
    abi, src, ytdlp, dst = sys.argv[1:5]; target, filters = TARGET[abi]; os.makedirs(dst, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp, ThreadPoolExecutor() as e:
        ff = slim_ffmpeg(unzip(f'{src}/libffmpeg.zip.so'), [f'{src}/libffmpeg.so', f'{src}/libffprobe.so'], target, tmp); py = slim_python(unzip(f'{src}/libpython.zip.so'), tmp)
        every = {**{'ffmpeg/' + n: b for n, b in ff.items()}, **{'python/' + n: b for n, b in py.items()}, **{'yt-dlp/' + n: b for n, b in unzip(ytdlp).items()}}
        code = {n: b for n, b in every.items() if isinstance(b, str) or b[:4] == b'\x7fELF'}; text = {n: b for n, b in every.items() if n not in code}
        list(e.map(lambda a: pack_xz(*a), [(code, f'{dst}/libcode.xz.so', *filters, '--lzma2=preset=9e,dict=16MiB,lc=2,lp=2,pb=2'), (text, f'{dst}/libtext.xz.so', '--lzma2=preset=9e,dict=16MiB,lc=4,lp=0,pb=0')]))
    open(f'{dst}/libonnxruntime4j_jni.so', 'wb').write(accept(f'{src}/libonnxruntime4j_jni.so', 'VERS_1.23.2', 'VERS_1.28.2'))
main()
