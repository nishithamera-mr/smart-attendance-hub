// Real in-browser face recognition using face-api.js (TensorFlow.js).
// Detection: TinyFaceDetector. Recognition: FaceNet-style 128-d embeddings compared by Euclidean distance.
// The Python/OpenCV version of the same pipeline is shown on the Settings page.
type FaceApi = typeof import("@vladmandic/face-api");
let api: FaceApi | null = null;
let loading: Promise<FaceApi> | null = null;
const MODELS = "https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.15/model";

export function loadFaceApi(): Promise<FaceApi> {
  if (api) return Promise.resolve(api);
  if (!loading) {
    loading = (async () => {
      const f = await import("@vladmandic/face-api");
      await Promise.all([
        f.nets.tinyFaceDetector.loadFromUri(MODELS),
        f.nets.faceLandmark68Net.loadFromUri(MODELS),
        f.nets.faceRecognitionNet.loadFromUri(MODELS),
      ]);
      api = f;
      return f;
    })();
  }
  return loading;
}

export type Detection = { descriptor: Float32Array; box: { x: number; y: number; width: number; height: number } };

export async function detectFace(video: HTMLVideoElement): Promise<Detection | null> {
  const f = await loadFaceApi();
  const r = await f.detectSingleFace(video, new f.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 }))
    .withFaceLandmarks().withFaceDescriptor();
  return r ? { descriptor: r.descriptor, box: r.detection.box } : null;
}

export function distance(a: ArrayLike<number>, b: ArrayLike<number>) {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += ((a[i] ?? 0) - (b[i] ?? 0)) ** 2;
  return Math.sqrt(s);
}

/** Returns best match under threshold, or null = "Unknown Face". */
export function bestMatch<T extends { descriptor?: number[] }>(d: Float32Array, people: T[], threshold: number) {
  let best: { person: T; dist: number } | null = null;
  for (const p of people) {
    if (!p.descriptor) continue;
    const dist = distance(d, p.descriptor);
    if (!best || dist < best.dist) best = { person: p, dist };
  }
  return best && best.dist < threshold ? best : null;
}

export async function startCamera(video: HTMLVideoElement) {
  const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: 640, height: 480 } });
  video.srcObject = stream;
  await video.play();
  return stream;
}
export const stopCamera = (s?: MediaStream | null) => s?.getTracks().forEach((t) => t.stop());
