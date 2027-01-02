// The two 3D pictures behind the film's thumbnail: the control room's window (without its clock), and the planet. paint.js draws everything else on top.
import { T, cam, control, dark, film, place } from '../lib.js';
import { scene } from '../../../engine/stage.js';
const space = () => { const s = place('space'); dark({ i: 3.4, amb: 1.1, from: [-8, 6, 10], fog: [0x120c2e, 300, 900] }); s.tank.visible = false; s.earth.visible = true; s.earth.position.set(0, 1.2, 0); s.earth.scale.setScalar(1.2); s.earth.rotation.set(0, 0, 0); return s; };
export default film({
  room({ t }) { const s = control(t); s.earth.visible = false; scene.traverse(o => { const p = o.isMesh && o.getWorldPosition(new T.Vector3()); if (p && Math.hypot(p.x + 5.2, p.y - 4.2) < 1 && p.z < -3.8) o.visible = false; }); cam(0, [-1.56, 3.1, .68, -1.56, 3.1, -4.35, 50]); return { fo: 5, ap: .0005, vig: .2 }; },
  planet() { const s = space(); s.globe.rotation.y = 5.42; cam(0, [0, 1.25, 4.6, 0, 1.25, 0, 40]); return { fo: 4.2, ap: .0002, vig: 0 }; },
});
