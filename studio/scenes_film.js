// SCENES FILM V01 — plays a whole story on one 2D canvas (3D picture + bubbles + titles + fades), and can record that canvas with its sound.
import { bubbles, wrapText, WEAK } from './scenes_engine.js?v=V01';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), F = 'Cairo,system-ui,sans-serif';
export function compose(x, W, H, stage, fade) { x.drawImage(stage.r.domElement, 0, 0, W, H); bubbles(x, W, H, stage); if (fade > 0) { x.fillStyle = 'rgba(4,6,18,' + clamp(fade, 0, 1) + ')'; x.fillRect(0, 0, W, H); } }
export function card(x, W, H, big, small, k) { // title card, k: 0..1 how far it has arrived
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#141a3d'); g.addColorStop(1, '#070b1f'); x.fillStyle = g; x.fillRect(0, 0, W, H); const u = Math.min(W, H * 1.4), e = 1 - Math.pow(1 - clamp(k * 1.6, 0, 1), 3); x.save(); x.globalAlpha = clamp(Math.min(k * 5, (1 - k) * 6), 0, 1); x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = /[\u0600-\u06ff]/.test(big) ? 'rtl' : 'ltr'; x.fillStyle = '#fbbf24'; x.fillRect(W / 2 - u * .09 * e, H / 2 + u * .1, u * .18 * e, u * .007); x.fillStyle = '#fff'; x.font = '900 ' + u * .075 + 'px ' + F; const L = wrapText(x, big, W * .84); L.forEach((l, i) => x.fillText(l, W / 2, H / 2 + (i - L.length + 1) * u * .1 + (1 - e) * u * .03)); if (small) { x.font = '700 ' + u * .03 + 'px ' + F; x.fillStyle = '#a3acd9'; x.fillText(small, W / 2, H / 2 + u * .16); } x.restore(); }
export const canRecord = () => !!(window.MediaRecorder && HTMLCanvasElement.prototype.captureStream);
const TYPES = ['video/mp4;codecs=avc1.64002A,mp4a.40.2', 'video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
export class Film {
  constructor(stage, sound) { this.stage = stage; this.sound = sound; }
  stop() { this.dead = true; }
  // run the story on canvas cv. o: {name, end, cards, rec, fps, onscene(i), ontime(done, total)} → the film as a Blob when recording
  async run(scenes, cv, o = {}) {
    const st = this.stage, W = cv.width, H = cv.height, x = cv.getContext('2d', { alpha: false }), total = scenes.reduce((s, q) => s + q.secs, 0) + (o.cards ? 4 : 0); this.dead = false; let done = 0, rec = null, parts = [], stream = null; st.size(W, H, 1); this.sound.start(); this.sound.stop();
    const frames = []; let hidden = false;
    if (o.rec) { stream = cv.captureStream(o.fps || (WEAK ? 30 : 60)); const a = this.sound.tap && this.sound.tap.stream.getAudioTracks()[0]; if (a) stream.addTrack(a.clone()); const type = TYPES.find(t => MediaRecorder.isTypeSupported(t)); rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: W * H * (o.fps === 30 ? 7 : 11), audioBitsPerSecond: 160000 }); rec.ondataavailable = e => { if (e.data.size) parts.push(e.data); }; }
    const hold = on => { if (!rec) return; try { if (on && rec.state === 'recording') rec.pause(); else if (!on && rec.state === 'paused') rec.resume(); } catch (e) {} }, vis = () => { hidden = document.hidden; if (rec) hold(hidden || this.loading); if (this.sound.x) hidden ? this.sound.x.suspend() : this.sound.x.resume(); }; document.addEventListener('visibilitychange', vis);
    const clock = (T, draw) => new Promise(r => { let t = 0, last = 0; const f = now => { if (this.dead) return r(); const dt = last ? Math.min(.1, (now - last) / 1000) : 1 / 60; if (last) frames.push(now - last); last = now; t += dt; if (t >= T) { done += T; draw(T, dt); return r(); } draw(t, dt); o.ontime && o.ontime(done + t, total); requestAnimationFrame(f); }; requestAnimationFrame(f); });
    try {
      if (o.cards) { // everything is fetched once before the first second is filmed
        x.fillStyle = '#070b1f'; x.fillRect(0, 0, W, H); for (let i = 0; i < scenes.length && !this.dead; i++) { o.onload && o.onload(i, scenes.length); await st.show(scenes[i]); } if (this.dead) return null; }
      if (rec) { this.loading = false; rec.start(1000); } if (o.cards) await clock(2.2, (t) => card(x, W, H, o.name, '', t / 2.2));
      for (let i = 0; i < scenes.length && !this.dead; i++) { const sc = scenes[i]; this.loading = true; hold(true); await st.show(sc); st.jump = true; st.frame(0, .02); this.loading = false; if (!hidden) hold(false); o.onscene && o.onscene(i); this.sound.scene(sc); await clock(sc.secs, (t, dt) => { st.frame(t, dt); compose(x, W, H, st, Math.max(1 - t / .35, 1 - (sc.secs - t) / .35)); this.sound.tick(st); }); }
      this.sound.stop(); if (o.cards && !this.dead) await clock(1.8, t => card(x, W, H, o.end, 'DINOSPEAR', t / 1.8));
    } finally { document.removeEventListener('visibilitychange', vis); this.sound.stop(); if (rec && rec.state !== 'inactive') { await new Promise(r => { rec.onstop = r; rec.stop(); }); } if (stream) stream.getTracks().forEach(t => t.stop()); }
    frames.sort((a, b) => a - b); this.fps = frames.length ? Math.round(1000 / frames[frames.length >> 1]) : 0; return rec && !this.dead ? new Blob(parts, { type: (rec.mimeType || 'video/webm').split(';')[0] }) : null; }
}
