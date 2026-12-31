import sys
from pocketsphinx import Decoder
import subprocess
for f in sys.argv[1:]:
  r=subprocess.check_output(['ffmpeg','-v','error','-i',f,'-ar','16000','-ac','1','-f','s16le','-'])
  d=Decoder();d.start_utt();d.process_raw(r,full_utt=True);d.end_utt();print(f,d.hyp().hypstr)
