"""Makes the accurate speech reader small enough to come with the app, with the same captions.

Nearly all of the reader is 265 tables of 8-bit numbers. Reading speech needs far fewer digits than that, as long as the
rounding is done with care:

1. small_reader.json says how coarse each table may be. Each was made coarser alone, and the change in what comes out at the end
   of the network was measured, so that the digits go where they matter.
2. Recordings of speech, some with noise, music and echo added, go through the network layer by layer, twice: through the published one, and
   through the coarse one as the phone's engine runs it. Each table is first bent so that it makes up for what the coarse layers before it get
   wrong (least squares). Then it is rounded row by row, and the rows still to come are changed so that they make up for most of a
   row's rounding error (this is GPTQ, arXiv 2210.17323, with a step of its own for each row).
3. What is left is written with rANS. core/Shrunk.kt describes the file and turns it back into the form the speech engine knows.

The reader is NVIDIA's parakeet-tdt-0.6b-v2 (CC BY 4.0), as published by the sherpa-onnx project:
https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8.tar.bz2

usage: small_reader.py <folder of that reader> <folder of speech: some 400 wav files, 16 kHz, one voice each> <out.scr> [coarser: 1 is as measured]
needs: gcc, 6 GB of memory, half an hour, pip install numpy scipy onnx onnxruntime kaldi_native_fbank
"""
import ctypes, gc, glob, json, os, shutil, struct, subprocess, sys, tempfile, zlib
from concurrent.futures import ThreadPoolExecutor
import kaldi_native_fbank as knf
import numpy as np
import onnx
import onnxruntime as ort
import scipy.linalg as la
from onnx import helper, numpy_helper
from scipy.linalg.blas import sgemm, ssyrk

home, sounds, target = sys.argv[1:4]; looser = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
pool = ThreadPoolExecutor(os.cpu_count()); folder = tempfile.TemporaryDirectory(); temp = folder.name; value = ort.OrtValue.ortvalue_from_numpy
STEPS = json.load(open(os.path.splitext(os.path.abspath(__file__))[0] + '.json'))          # table: its step, in spreads of its numbers

# ---------------------------------------------------------------- speech as in streams

def wav(path):
    b = open(path, 'rb').read(); kind = int.from_bytes(b[20:22], 'little'); b = b[b.index(b'data') + 8:]; b = b[:len(b) // 4 * 4]
    return np.frombuffer(b, '<f4').copy() if kind == 3 else np.frombuffer(b, '<i2').astype('f4') / 32768
def level(x): return x / np.sqrt((x ** 2).mean() + 1e-9)
def music(n, r):
    out = np.zeros(n, 'f4'); beat = r.uniform(.3, .7); root = r.uniform(80, 240)
    for a in range(0, n, int(beat * 16000)):
        e = min(n, a + int(beat * 25600)); t = np.arange(e - a) / 16000; fade = np.exp(-t * r.uniform(1, 6))
        for tone in r.choice([0, 3, 4, 5, 7, 10, 12, 15, 16, 19], 3, replace=False):
            for k in range(1, 7): out[a:e] += fade * np.sin(2 * np.pi * root * 2 ** (tone / 12) * k * t + r.uniform(0, 6)) / k ** r.uniform(.6, 1.4)
        k = min(2400, e - a); out[a:a + k] += np.exp(-np.arange(k) / r.uniform(200, 900)) * r.standard_normal(k) * 3
    return out
def noise(n, r): f = np.fft.rfft(r.standard_normal(n)); return np.fft.irfft(f / np.maximum(1, np.arange(len(f))) ** r.uniform(0, .9), n).astype('f4')
def sound(k):
    """One recording: faster or slower, in a room, with other highs and lows, and most often with voices, music or noise behind it."""
    r = np.random.default_rng(1000 + k); a = level(wav(files[k])); behind = r.random() > .35
    if r.random() < .35: a = np.interp(np.arange(0, len(a) - 1, r.uniform(.85, 1.3)), np.arange(len(a)), a).astype('f4')
    if r.random() < .3:
        m = int(16000 * r.uniform(.1, .5)); e = r.standard_normal(m) * np.exp(-np.arange(m) / (m / r.uniform(3, 7))); e *= r.uniform(.2, .8) / np.sqrt((e ** 2).sum()); e[0] = 1; n = len(a) + m
        a = np.fft.irfft(np.fft.rfft(a, n) * np.fft.rfft(e, n), n)[:len(a)].astype('f4')
    if r.random() < .4: f = np.fft.rfft(a); a = np.fft.irfft(f * np.interp(np.arange(len(f)), np.linspace(0, len(f), 6), 10 ** (r.uniform(-9, 9, 6) / 20)), len(a)).astype('f4')
    a = level(a)
    if behind:
        b = np.zeros(len(a), 'f4')
        if r.random() < .5:
            for _ in range(r.integers(1, 5)): b += level(np.resize(wav(files[r.integers(len(files))]), len(a))) * r.uniform(.3, 1)
        if r.random() < .55: b += level(music(len(a), r)) * r.uniform(.5, 1.5)
        if r.random() < .5 or not b.any(): b += level(noise(len(a), r)) * r.uniform(.3, 1)
        a = a + level(b) * 10 ** (-r.uniform(1, 18) / 20)
    return np.clip(level(a) * .06 * 10 ** (r.uniform(-10, 8) / 20), -1, 1)
def features(a):
    """What the speech engine makes of sound before the network gets it."""
    o = knf.FbankOptions(); o.frame_opts.dither = 0; o.frame_opts.remove_dc_offset = False; o.frame_opts.window_type = 'hann'; o.mel_opts.low_freq = 0; o.mel_opts.num_bins = 128; o.mel_opts.is_librosa = True
    f = knf.OnlineFbank(o); f.accept_waveform(16000, a.tolist()); x = np.stack([f.get_frame(i) for i in range(f.num_frames_ready)]); return ((x - x.mean(0)) / (x.std(0) + 1e-5)).T[None].astype('f4')

# ---------------------------------------------------------------- the network

def read(name): return open(os.path.join(home, name), 'rb').read()
shutil.copy(os.path.join(home, 'encoder.int8.weights'), temp)                                # pieces of the network look for it beside themselves
net = onnx.load(os.path.join(home, 'encoder.int8.onnx'), load_external_data=False); graph = net.graph; opened = {i.name: i for i in graph.initializer}; maker = {o: n for n in graph.node for o in n.output}
published = np.frombuffer(read('encoder.int8.weights'), 'u1'); coarse = published.copy()                                      # the second one is filled in on the way
class Table:
    """A table of 8-bit numbers, the node that uses it and what goes into that."""
    def __init__(s, node):
        i = opened[node.input[1]]; e = {x.key: int(x.value) for x in i.external_data if x.key != 'location'}; s.name = i.name; s.dims = tuple(i.dims); s.at = slice(e['offset'], e['offset'] + e['length'])
        s.conv = node.op_type == 'ConvInteger'; s.zero = int(numpy_helper.to_array(opened[node.input[3]])); s.scale = float(numpy_helper.to_array(opened[i.name.replace('_quantized', '_scale')]))
        s.source = maker[node.input[0]].input[0]; s.place = node.name.removesuffix('_quant'); s.size = e['length']
    def numbers(s): w = published[s.at].astype('f4') - s.zero; return w.reshape(s.dims)[:, :, 0].T if s.conv else w.reshape(s.dims)      # inputs x outputs
tables = {t.name: t for t in (Table(n) for n in graph.node if n.op_type in ('MatMulInteger', 'ConvInteger') and n.input[1] in opened and opened[n.input[1]].external_data)}
big = {t.place: t for t in tables.values() if t.size > 1e6}; assert set(STEPS) == {t.name for t in big.values()}

def plain(net):
    """The same network with ordinary multiplications. Its tables are inputs called <name>_f."""
    m = onnx.ModelProto(); m.CopyFrom(net); g = m.graph; users = {}
    for n in g.node:
        for x in n.input: users.setdefault(x, []).append(n)
    nodes = []; gone = set()
    for n in g.node:
        if n.op_type in ('MatMulInteger', 'ConvInteger') and n.input[1] in tables:
            cast, = users[n.output[0]]; scale, = users[cast.output[0]]; gone |= {id(cast), id(scale)}; p = helper.make_node('Conv' if n.op_type == 'ConvInteger' else 'MatMul', [tables[n.input[1]].source, n.input[1] + '_f'], [scale.output[0]], name=n.name); p.attribute.extend(n.attribute); nodes.append(p)
        else: nodes.append(n)
    nodes = [n for n in nodes if id(n) not in gone]; done = []; have = {i.name for i in g.input} | set(opened) | {t + '_f' for t in tables} | {''}
    while nodes:                                            # each after what it needs
        wait = []
        for n in nodes:
            if all(x in have for x in n.input): done.append(n); have |= set(n.output)
            else: wait.append(n)
        if len(wait) == len(nodes): break                   # only rounding that nobody needs any more is left
        nodes = wait
    del g.node[:]; g.node.extend(done); return m

class Part:
    """A piece of a network, from the tensors that are at hand in `known` to the ones in `outs`. Runs on many recordings at once."""
    def __init__(s, m, outs, known):
        g = m.graph; made = {o: n for n in g.node for o in n.output}; seen = set(); keep = set(); need = list(outs); s.outs = outs; s.inputs = []; s.tables = []; fixed = []
        while need:
            x = need.pop()
            if not x or x in seen: continue
            seen.add(x)
            if x in known: s.inputs.append(x)
            elif x.removesuffix('_f') in tables and (x.endswith('_f') or tables[x].place in big): s.tables.append(x)
            elif x in opened: fixed.append(opened[x])
            else: keep.add(id(made[x])); need += made[x].input
        kinds = {'float32': 1, 'bool': 9, 'int64': 7}; info = helper.make_tensor_value_info
        ins = [info(x, kinds[known[x].dtype.name], None) for x in s.inputs] + [info(x, 1 if x.endswith('_f') else 2, tables[x.removesuffix('_f')].dims) for x in s.tables]
        p = helper.make_model(helper.make_graph([n for n in g.node if id(n) in keep], 'part', ins, [helper.make_empty_tensor_value_info(o) for o in outs], fixed), opset_imports=m.opset_import, ir_version=m.ir_version); path = os.path.join(temp, 'part.onnx'); onnx.save(p, path)
        o = ort.SessionOptions(); o.intra_op_num_threads = o.inter_op_num_threads = 1; o.enable_cpu_mem_arena = False; o.log_severity_level = 3; o.add_session_config_entry('session.disable_prepacking', '1'); s.run = ort.InferenceSession(path, o, providers=['CPUExecutionProvider']).run_with_ort_values
    def __call__(s, known):
        def table(x): t = tables[x.removesuffix('_f')]; return value(((published[t.at].astype('f4') - t.zero) * np.float32(t.scale)).reshape(t.dims) if x.endswith('_f') else coarse[t.at].reshape(t.dims))
        w = {x: table(x) for x in s.tables}; return list(pool.map(lambda k: [v.numpy() for v in s.run(s.outs, {**w, **{x: value(k[x]) for x in s.inputs}})], known))

# ---------------------------------------------------------------- rounding

def heard(x):
    """What the engine keeps of x: it rounds what goes into a table to 8 bits on the way."""
    lo = min(0., float(x.min())); hi = max(0., float(x.max())); s = np.float32((hi - lo) / 255) or 1; z = np.rint(-lo / s); return ((np.clip(np.rint(x / s) + z, 0, 255) - z) * s).astype('f4')
def sums(got, right, size, conv):
    """Products of what the coarse network puts into a table: with itself, and with what belongs there."""
    H = np.zeros((size, size), 'f4', order='F'); K = H.copy(order='F'); flat = lambda x: (x.transpose(0, 2, 1) if conv else x).reshape(-1, size)[::2 if size > 2000 else 1]
    for i in range(0, len(got), 32):
        a = np.asfortranarray(np.concatenate(list(pool.map(lambda x: flat(heard(x)), got[i:i + 32]))).T); b = np.asfortranarray(np.concatenate([flat(x) for x in right[i:i + 32]]).T)
        H = ssyrk(1., a, beta=1., c=H, overwrite_c=1); K = sgemm(1., a, b, beta=1., c=K, trans_b=1, overwrite_c=1)
    return np.triu(H) + np.triu(H, 1).T, K
def lower(A): c, e = la.lapack.dpotrf(A, lower=1, overwrite_a=1); assert e == 0; return c
def fit(names, H, K):
    """Rounds tables that get the same input. H and K: see sums()."""
    n = len(H); H = H.astype('f8'); d = np.diag(H).copy(); soft = .01 * d.mean(); H[np.diag_indices(n)] += soft; K = K.astype('f8'); K[np.diag_indices(n)] += soft
    bend = la.cho_solve((lower(H.copy(order='F')), True), K).astype('f4')                                          # from what comes in to what should have come in
    o = np.argsort(-d, kind='stable'); i, _ = la.lapack.dpotri(lower(np.asfortranarray(H[np.ix_(o, o)])), lower=1, overwrite_c=1); i = np.tril(i) + np.tril(i, -1).T; u, _ = la.lapack.dpotrf(i, lower=0); u = np.triu(u).astype('f4')
    fine = np.diag(u) / np.exp(np.log(np.diag(u)).mean())                                                         # inputs that matter little get a coarse step
    for name in names:
        t = big[name]; w = t.numbers(); step = np.clip(np.rint(STEPS[t.name] * looser * w.std() * fine * 256), 256, 65535).astype('i4'); w = (bend @ w)[o]; q = np.zeros(w.shape, 'i2'); v = q.copy()
        for a in range(0, n, 128):
            b = min(n, a + 128); x = w[a:b]; near = u[a:b, a:b]; e = np.empty_like(x)
            for k in range(b - a):
                s = int(step[a + k]) << 8; most = [(z * 65536 + s - 1) // s for z in (t.zero, 255 - t.zero)]; q[a + k] = np.clip(np.rint(x[k] * np.float32(65536 / s)), -most[0], most[1]); v[a + k] = np.clip((q[a + k].astype('i4') * s + 32768) >> 16, -t.zero, 255 - t.zero); e[k] = (x[k] - v[a + k]) / near[k, k]
                if k + 1 < b - a: x[k + 1:] -= np.outer(near[k, k + 1:], e[k])
            if b < n: w[b:] -= u[a:b, b:].T @ e
        back = np.argsort(o); v = (v[back] + t.zero).astype('u1'); coarse[t.at] = (v.T if t.conv else v).ravel(); packed[name] = pack(t, q[back], step[back])

# ---------------------------------------------------------------- writing

CODER = r'''
#include <stdint.h>
/* rANS: writes n symbols backwards from end, two states taking turns, and gives the number of bytes */
long code(const uint8_t *s, const uint8_t *kind, long n, long cols, int turned, long row, const uint16_t *freq, const uint16_t *from, uint8_t *end) {
  uint32_t x[2] = {32768, 32768}; uint8_t *o = end;
  for (long i = n - 1; i >= 0; i--) {
    long k = (turned ? kind[i % cols] : kind[row + i / cols]) * 256L + s[i]; uint32_t f = freq[k], y = x[i & 1];
    if ((uint64_t)y >= (uint64_t)f << 19) { o -= 2; o[0] = y; o[1] = y >> 8; y >>= 16; }
    x[i & 1] = (y / f << 12) + y % f + from[k];
  }
  for (int j = 1; j >= 0; j--) { o -= 4; for (int q = 0; q < 4; q++) o[q] = x[j] >> 8 * q; }
  return end - o;
}'''
open(os.path.join(temp, 'code.c'), 'w').write(CODER); subprocess.run(['gcc', '-O2', '-shared', '-fPIC', '-o', temp + '/code.so', temp + '/code.c'], check=True); code = ctypes.CDLL(temp + '/code.so').code; code.restype = ctypes.c_long
packed = {}; be = struct.pack; PART = 1 << 17; pointer = lambda a, at=0: ctypes.c_void_p(a.ctypes.data + at)
def pack(t, q, step):
    size = np.clip(np.round(4 * np.log2(np.sqrt((q.astype('f4') ** 2).mean(1)) + 1e-9)), -40, 40).astype(int)        # rows with numbers of like size share a table of probabilities
    while True:
        u, many = np.unique(size, return_counts=True); i = int(many.argmin())
        if len(u) < 2 or many[i] >= max(2, len(size) // 200): break
        size[size == u[i]] = u[i - 1 if i == len(u) - 1 or (i > 0 and u[i] - u[i - 1] < u[i + 1] - u[i]) else i + 1]                                          # too few to be worth one
    kind = np.searchsorted(u, size).astype('u1'); low = np.zeros(len(u), int); freq = np.zeros((len(u), 256), 'u2'); head = step.astype('>u2').tobytes() + kind.tobytes() + bytes([len(u)])
    for k in range(len(u)):
        x = q[kind == k].ravel(); low[k] = x.min(); h = np.bincount(x - low[k]).astype('f8'); f = np.maximum(np.rint(h / h.sum() * 4096), h > 0).astype(int)
        while f.sum() != 4096: one = 1 if f.sum() < 4096 else -1; f[int(np.where(f > (0 if one > 0 else 1), -one * h / np.maximum(f, 1), np.inf).argmin())] += one      # where it costs least
        freq[k, :len(f)] = f; head += be('>hH', low[k], len(f)) + f.astype('>u2').tobytes()
    start = np.cumsum(freq, 1, dtype='u2') - freq; s = (q - low[kind][:, None]).astype('u1'); s = s.T if t.conv else s; rows, cols = s.shape; room = np.empty(PART * 2 + 64, 'u1'); z = zlib.compress(head, 9)
    out = be('>cIIBBII', b'M', rows, cols, t.conv, t.zero, len(head), len(z)) + z
    for a in range(0, rows, PART // cols):
        x = np.ascontiguousarray(s[a:a + PART // cols]); n = code(pointer(x), pointer(kind), ctypes.c_long(x.size), ctypes.c_long(cols), int(t.conv), ctypes.c_long(a), pointer(freq), pointer(start), pointer(room, len(room))); out += be('>I', n) + room[len(room) - n:].tobytes()
    return out
def simple(b): return b''.join(be('>cII', b'B', len(b[i:i + (1 << 22)]), len(z)) + z for i in range(0, len(b), 1 << 22) for z in [zlib.compress(b[i:i + (1 << 22)], 9)])
def whole(name, body, b): return b'F' + bytes([len(name)]) + name.encode() + body + b'C' + be('>I', zlib.crc32(b))

# ---------------------------------------------------------------- layer by layer

files = sorted(glob.glob(sounds + '/**/*.wav', recursive=True)); exact = plain(net); gap = lambda got, right: 10 * np.log10(sum(((a - b) ** 2).sum() for a, b in zip(got, right)) / sum(((b - b.mean((0, 1))) ** 2).sum() for b in right) + 1e-12)
spoken = [{'audio_signal': x, 'length': np.array([x.shape[2]], 'i8')} for x in pool.map(lambda k: features(sound(k)), range(len(files)))]
masks = ['/layers.0/conv/Unsqueeze_output_0', '/layers.0/self_attn/Unsqueeze_4_output_0', '/layers.0/self_attn/Unsqueeze_35_output_0']; waves = '/pos_enc/Slice_output_0'
entry, = (t for p, t in big.items() if 'layers' not in p); into = lambda l: next(n.input[0] for n in graph.node if n.name == f'/layers.{l}/norm_feed_forward1/LayerNormalization')
def learn(ts, known, right):
    """Rounds tables that share an input, given what the coarse network puts in and what should have been there."""
    H, K = sums([k[ts[0].source] for k in known], right, ts[0].dims[1 if ts[0].conv else 0], ts[0].conv); fit([t.place for t in ts], H, K)
def go(known, outs):
    for k, r in zip(known, Part(net, outs, known[0])(known)): k.update(zip(outs, r))

right = Part(exact, [entry.source, into(0), waves] + masks, spoken[0])(spoken); go(spoken, [entry.source]); learn([entry], spoken, [r[0] for r in right]); go(spoken, [into(0)])
common = [dict(zip([waves] + masks, r[2:])) for r in right]; good = [r[1] for r in right]; now = [k[into(0)] for k in spoken]; del right, spoken; gc.collect(); print(f'entry: {gap(now, good):.1f} dB', flush=True)
angles, = (numpy_helper.to_array(a.t) for n in graph.node for a in n.attribute if a.type == onnx.AttributeProto.TENSOR and a.t.ByteSize() > 1e7); middle = angles.shape[1] // 2
for l in range(sum(p.endswith('linear_q/MatMul') for p in big)):
    at = f'/layers.{l}/'; T = lambda p: big[at + p]; here = into(l); end = at + 'norm_out/LayerNormalization_output_0'; sums_ = [at + 'Add_output_0', at + 'Add_1_output_0', at + 'Add_2_output_0']
    steps = [([T('feed_forward1/linear1/MatMul')], []), ([T('feed_forward1/linear2/MatMul')], []), ([T(f'self_attn/linear_{x}/MatMul') for x in 'qkv'], sums_[:1]), ([T('self_attn/linear_out/MatMul')], []),
             ([T('conv/pointwise_conv1/Conv')], sums_[1:2]), ([T('conv/pointwise_conv2/Conv')], []), ([T('feed_forward2/linear1/MatMul')], sums_[2:]), ([T('feed_forward2/linear2/MatMul')], [])]
    should = Part(exact, [ts[0].source for ts, _ in steps] + [end], {**common[0], here: good[0]})([{**c, here: g} for c, g in zip(common, good)]); known = [{**c, here: h} for c, h in zip(common, now)]
    # Where a sound is, as sines and cosines: the same in both networks. Distances up to 48 seconds, and more weight on the ones that are common.
    H = sum(heard(c[waves])[0].T @ heard(c[waves])[0] for c in common[::4]); far = angles[0, middle - 600:middle + 601]; far = far.T @ far; H = H / np.trace(H) + .5 * far / np.trace(far); fit([at + 'self_attn/linear_pos/MatMul'], H, H)
    for i, (ts, also) in enumerate(steps):
        go(known, [ts[0].source] + also); learn(ts, known, [s[i] for s in should])
        for s in should: s[i] = None
    go(known, [end]); good = [s[-1] for s in should]; now = [k[end] for k in known]; del known, should; gc.collect(); print(f'layer {l}: {gap(now, good):.1f} dB, {sum(map(len, packed.values())) / 1e6:.0f} MB', flush=True)

# ---------------------------------------------------------------- the file

def waves_(b):
    """The graph holds 40 MB of sines and cosines. The app works them out."""
    raw = next(a.t.raw_data for n in graph.node for a in n.attribute if a.type == onnx.AttributeProto.TENSOR and a.t.ByteSize() > 1e7); i = b.index(raw); rows, cols = angles.shape[1:]; p = np.arange(middle, middle - rows, -1).astype('f4')[:, None]
    f = np.exp(np.arange(0, cols, 2) * (-np.log(10000.) / cols)).astype('f4'); best = f.copy(); least = np.full(len(f), 9.)
    for _ in range(3): f = np.nextafter(f, np.float32(0))
    for _ in range(7):                                      # the last digit of each frequency, as the table has it
        a = (p * f).astype('f8'); off = np.maximum(abs(np.sin(a).astype('f4') - angles[0, :, 0::2]), abs(np.cos(a).astype('f4') - angles[0, :, 1::2])).max(0); best = np.where(off < least, f, best); least = np.minimum(off, least); f = np.nextafter(f, np.float32(9))
    assert least.max() < 1e-5; a = (p * best).astype('f8'); w = np.empty((rows, cols), '<f4'); w[:, 0::2] = np.sin(a); w[:, 1::2] = np.cos(a)
    return simple(b[:i]) + be('>cIiI', b'W', rows, middle, len(best)) + best.astype('>f4').tobytes() + simple(b[i + len(raw):]), b[:i] + w.tobytes() + b[i + len(raw):]
with open(target, 'wb') as out:
    body = b''; at = 0
    for p, t in sorted(big.items(), key=lambda x: x[1].at.start): body += simple(coarse[at:t.at.start].tobytes()) + packed[p]; at = t.at.stop
    out.write(b'SCR1' + whole('encoder.int8.weights', body + simple(coarse[at:].tobytes()), coarse.tobytes())); out.write(whole('encoder.int8.onnx', *waves_(read('encoder.int8.onnx'))))
    for f in ('decoder.int8.onnx', 'joiner.int8.onnx', 'tokens.txt'): out.write(whole(f, simple(read(f)), read(f)))
    out.write(b'E')
print(f'{os.path.getsize(target) / 1e6:.0f} MB')
