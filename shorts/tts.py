import onnx,onnxruntime as ort,numpy as np,json,subprocess,re,sys
from scipy.io import wavfile
V={";":1,":":2,",":3,".":4,"!":5,"?":6,"—":9,"…":10,'"':11," ":16,"A":24,"I":25,"O":31,"W":39,"Y":41,"ᵊ":42,"a":43,"b":44,"c":45,"d":46,"e":47,"f":48,"h":50,"i":51,"j":52,"k":53,"l":54,"m":55,"n":56,"o":57,"p":58,"q":59,"r":60,"s":61,"t":62,"u":63,"v":64,"w":65,"x":66,"y":67,"z":68,"ɑ":69,"ɐ":70,"ɒ":71,"æ":72,"ɔ":76,"ð":81,"ʤ":82,"ə":83,"ɚ":85,"ɛ":86,"ɜ":87,"ɡ":92,"ɪ":102,"ŋ":112,"θ":119,"ɹ":123,"ɾ":125,"ʃ":131,"ʧ":133,"ʊ":135,"ʌ":138,"ʒ":147,"ʔ":148,"ˈ":156,"ˌ":157,"ː":158,"ᵻ":177}
m=onnx.load('k.onnx');m.graph.output.append(onnx.helper.make_tensor_value_info('/encoder/Clip_output_0',1,None))
s=ort.InferenceSession(m.SerializeToString())
voice=sys.argv[1];speed=float(sys.argv[2])
st=np.fromfile(f'node_modules/kokoro-js/voices/{voice}.bin',np.float32).reshape(-1,1,256)
# sentence, gap after (s)
L=[("In nineteen twenty five, this man sold the Eiffel Tower.",.16),("The buyer? A scrap metal dealer.",.14),("He took the cash, and ran.",.16),("Then he came back, and tried to sell it again!",.0)]
out=[np.zeros(int(24000*.12),np.float32)];t=.12;W=[]
allw=[re.findall(r"[\w']+|[.,!?]",x) for x,_ in L]
def phon(ws): return json.loads(subprocess.check_output(['node','ph.cjs',json.dumps(ws)]))
for (txt,gap),toks in zip(L,allw):
  # phonemise clauses in context, then keep word splits
  cl=[c for c in re.split(r'([.,!?])',txt) if c.strip()]
  ps='';spans=[]
  for c in cl:
    if c in '.,!?': ps+=c;continue
    if ps: ps+=' '
    p=phon([c.strip()])[0].strip().replace('r','ɹ').replace('ɚ','əɹ').replace('ɜːɹ','ɜːɹ').replace('dʒ','ʤ').replace('tʃ','ʧ').replace('eɪ','A').replace('aɪ','I').replace('oʊ','O').replace('aʊ','W').replace('ɔɪ','Y')
    base=len(ps);ps+=p;i=base
    for w in p.split(' '): spans.append((i,i+len(w)));i+=len(w)+1
  ids=[0]+[V[c] for c in ps]+[0]
  wav,d=s.run(['waveform','/encoder/Clip_output_0'],{'input_ids':np.array([ids],np.int64),'style':st[len(ids)-2],'speed':np.array([speed],np.float32)})
  wav=wav.flatten();d=d.flatten();cs=np.concatenate([[0],np.cumsum(d)])*len(wav)/d.sum()/24000
  # trim lead/tail silence
  a=np.where(np.abs(wav)>.012)[0];lo=max(0,a[0]-480);hi=min(len(wav),a[-1]+1200)
  print(ps, len(spans), round((hi-lo)/24000,2))
  for x,y in spans: W.append((ps[x:y],round(t+cs[x+1]-lo/24000,3),round(t+cs[y+1]-lo/24000,3)))
  seg=wav[lo:hi].copy();seg[:120]*=np.linspace(0,1,120);seg[-600:]*=np.linspace(1,0,600)
  out+=[seg,np.zeros(int(gap*24000),np.float32)];t+=(hi-lo)/24000+int(gap*24000)/24000
o=np.concatenate(out);wavfile.write(f'vo_{voice}.wav',24000,(o/np.abs(o).max()*.9*32767).astype(np.int16))
json.dump(W,open(f'w_{voice}.json','w'),ensure_ascii=False)
for w in W: print(*w)
print('total',t)
