"""Google Colab front end for clipper.py. Used by clipper.ipynb."""
import shutil
from pathlib import Path

from IPython.display import HTML, Video, display

from clipper import make_clips, run

OUT = Path("/content/clips")
WEBSITE = "https://claude.ai/artifact/19U3Cpz2Tc7YsaBhLJ7fnP"
FRAMING = {"Automatic": "auto", "Webcam on top": "split", "Crop to the face": "face",
           "Whole picture": "fit"}


def explain(error):
    text = str(error)
    if "not a bot" in text or "HTTP Error 403" in text or "HTTP Error 429" in text:
        return ("The site refused to send the video to Google's computer. This happens most with "
                "YouTube. Try Runtime > Disconnect and delete runtime, then run again to get a "
                f"different computer, or use a video file on the website: {WEBSITE}")
    return text


def start(link, clips=3, length=30, headline="", framing="Automatic", captions=True, out=OUT):
    link = link.strip()
    if not link.lower().startswith(("http://", "https://")):
        print("Paste a full video link in the Link box, then press the play button again.")
        return []
    shutil.rmtree(out, ignore_errors=True)
    try:
        made = make_clips(link, out, int(clips), int(length), headline.strip(), captions,
                          layout=FRAMING[framing], progress=lambda m: print(m, flush=True))
    except Exception as e:
        print("\nThat did not work.\n" + explain(e))
        return []
    print(f"\n{len(made)} ready. Press Download under the ones you like.")
    for n, clip in enumerate(made, 1):
        show(Path(out) / clip.file, n, clip)
    return made


def show(path, n, clip):
    import ipywidgets
    from google.colab import files
    small = path.with_name(f"preview_{n}.mp4")     # the page holds previews, so keep them light
    run(["ffmpeg", "-y", "-v", "error", "-i", path, "-vf", "scale=360:-2", "-c:v", "libx264",
         "-preset", "veryfast", "-crf", "28", "-c:a", "aac", "-b:a", "96k", small])
    at = int(clip.source_start)
    display(HTML(f"<h3>Clip {n}</h3>{clip.duration:.0f} seconds, from "
                 f"{at // 3600}:{at // 60 % 60:02}:{at % 60:02} in the video"))
    display(Video(str(small), embed=True, width=270))
    button = ipywidgets.Button(description=f"Download clip {n}", button_style="warning")
    button.on_click(lambda _: files.download(str(path)))
    display(button)
