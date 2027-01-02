// The picture behind the film's thumbnail: the duck, one big red lever, and the Earth watching. tools/thumbnail.cjs adds the words.
import { DECK, LX, bird, cam, control, film } from '../lib.js';
const stage = (t, k) => { const s = control(t); s.knobs[k].material.color.set('#ff2a1a'); s.knobs[k].material.emissive.set('#ff2a1a'); s.knobs[k].material.emissiveIntensity = .7; return s; };
export default film({
  a({ t }) { const s = stage(t, 5), x = LX(5); s.earth.position.set(2.0, 2.75, -9.5); s.earth.scale.setScalar(1.06); s.set(5, .95); cam(0, [.25, 1.5, 1.5, .25, 1.9, -1.1, 50]); bird.show({ look: 0, eyes: { lid: .45, low: .2, gx: .3 }, flap: .5 }, x - 1.3, DECK, -.72, 1.95); return { fo: 2.3, ap: .003, vig: .4 }; },
});
