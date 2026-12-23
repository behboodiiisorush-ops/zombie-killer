// finds people in the camera picture, in a background thread, so the game never waits for it. Nothing leaves the phone.
self.exports = {}; self.module = { exports: self.exports };
importScripts('vision_bundle.js');
let det = null;
onmessage = async (e) => {
  const d = e.data;
  if (d.init) {
    try {
      const { FilesetResolver, PoseLandmarker } = self.exports, fs = await FilesetResolver.forVisionTasks(new URL('.', self.location.href).href.replace(/\/$/, ''));
      det = await PoseLandmarker.createFromOptions(fs, { baseOptions: { modelAssetPath: new URL('../models/pose_landmarker_lite.task', self.location.href).href, delegate: 'CPU' }, canvas: new OffscreenCanvas(1, 1), runningMode: 'VIDEO', numPoses: 3, minPoseDetectionConfidence: 0.5, minPosePresenceConfidence: 0.5, minTrackingConfidence: 0.45 });
      postMessage({ ready: true });
    } catch (x) { postMessage({ fail: String(x && x.message || x) }); }
    return;
  }
  let people = []; const t0 = performance.now();
  try { const r = det.detectForVideo(d.im, d.t); people = r.landmarks || []; if (r.close) r.close(); } catch (x) { /* next picture */ }
  d.im.close(); postMessage({ people: people.map((l) => l.map((q) => ({ x: q.x, y: q.y, visibility: q.visibility }))), ms: performance.now() - t0 });
};
