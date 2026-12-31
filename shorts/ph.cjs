const {phonemize}=require('phonemizer');
(async()=>{const L=JSON.parse(process.argv[2]);const o=[];for(const s of L){o.push((await phonemize(s,'en-us')).join(' '))}console.log(JSON.stringify(o))})()
