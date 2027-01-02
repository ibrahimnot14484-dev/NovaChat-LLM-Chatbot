// Text -> IPA with espeak-ng (WASM build). Usage: node phonemes.cjs '["text", ...]'
const { phonemize } = require('phonemizer');
(async () => {
  const out = [];
  for (const s of JSON.parse(process.argv[2])) out.push((await phonemize(s, 'en-us')).join(' '));
  console.log(JSON.stringify(out));
})();
