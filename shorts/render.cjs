// node render.cjs outdir width t1,t2,.. | node render.cjs outdir width all k n
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
(async()=>{const[,,out,w,ts,k,n]=process.argv;fs.mkdirSync(out,{recursive:true});const mt={'.js':'text/javascript','.html':'text/html','.json':'application/json'};
const s=http.createServer((q,r)=>{const f=path.join(__dirname,q.url.split('?')[0]);fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0,'127.0.0.1');await new Promise(r=>s.on('listening',r));
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('console',m=>/error|warn/i.test(m.type())&&console.log(m.text().slice(0,600)));p.on('pageerror',e=>console.log('ERR',e.message,e.stack?.slice(0,300)));
await p.goto(`http://127.0.0.1:${s.address().port}/index.html?w=${w}`);await p.waitForFunction('window.ready',{timeout:90000});
let L=ts=='all'?[...Array(Math.round(10.6*30)).keys()].filter(i=>i%n==k).map(i=>[i,i/30]):ts.split(',').map(t=>[t,+t]);
for(const[i,t]of L){const f=`${out}/${ts=='all'?String(i).padStart(4,'0'):'t'+i}.jpg`;if(ts=='all'&&fs.existsSync(f))continue;const a=Date.now();const d=await p.evaluate(t=>window.frame(t),t);fs.writeFileSync(f,Buffer.from(d,'base64'));if(ts!='all')console.log(t,Date.now()-a,'ms')}
await b.close();s.close()})()
