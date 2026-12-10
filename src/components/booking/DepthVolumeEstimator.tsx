import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  Layers,
  Loader2,
  Truck,
} from 'lucide-react';

export interface DepthEstimateResult {
  foregroundCoveragePct: number; // 0..100
  depthProminenceScore: number; // 0..100
  loadTier:
    | 'Small Bag / Single Item'
    | 'Medium Household Pile'
    | 'Large Bulk / Furniture Load'
    | 'Full Cleanout / Garden Heap';
  volumeRange: string;
  recommendedVehicle: string;
  suggestedWeightKg: number;
  width: number;
  height: number;
  normalizedDepth: Float32Array; // 0..1 (1 = nearest foreground, 0 = background)
  isDemoFallback: boolean;
  modelUsed: string;
}

interface DepthVolumeEstimatorProps {
  photoUrl: string;
  appliedEstimate?: {
    estimatedWeightKg: number;
    estimatedVolumeLabel: string;
    recommendedVehicle: string;
  } | null;
  onApplyEstimate: (estimate: {
    estimatedWeightKg: number;
    estimatedVolumeLabel: string;
    recommendedVehicle: string;
  }) => void;
}

type DepthPipelineFn = (input: unknown) => Promise<{
  predicted_depth: {
    data: Float32Array | number[];
    dims: number[];
  };
  depth?: {
    data: Uint8Array;
    width: number;
    height: number;
  };
}>;

let cachedDepthPipelinePromise: Promise<{
  pipe: DepthPipelineFn;
  modelId: string;
  backend: string;
}> | null = null;

function classifyDepthMetrics(
  normalizedDepth: Float32Array,
  width: number,
  height: number,
  isDemoFallback: boolean,
  modelUsed: string
): DepthEstimateResult {
  const total = normalizedDepth.length;
  let foregroundCount = 0;
  let fgDepthSum = 0;
  let bgDepthSum = 0;
  let bgCount = 0;

  // Threshold normalized inverse-depth >= 0.50 to isolate elevated foreground pile
  const fgThreshold = 0.5;
  for (let i = 0; i < total; i++) {
    const val = normalizedDepth[i];
    if (val >= fgThreshold) {
      foregroundCount++;
      fgDepthSum += val;
    } else {
      bgCount++;
      bgDepthSum += val;
    }
  }

  const fgCoveragePct = Math.max(
    4,
    Math.min(95, Math.round((foregroundCount / Math.max(1, total)) * 100))
  );
  const fgMean = foregroundCount > 0 ? fgDepthSum / foregroundCount : 0.6;
  const bgMean = bgCount > 0 ? bgDepthSum / bgCount : 0.25;
  const separation = Math.max(0, Math.min(1, (fgMean - bgMean) * 1.45));

  // Combined 0-100 spatial prominence score blending area & 3D relief
  const depthProminenceScore = Math.max(
    8,
    Math.min(99, Math.round(fgCoveragePct * 0.58 + separation * 42))
  );

  let loadTier: DepthEstimateResult['loadTier'];
  let volumeRange: string;
  let recommendedVehicle: string;
  let suggestedWeightKg: number;

  if (depthProminenceScore < 28) {
    loadTier = 'Small Bag / Single Item';
    volumeRange = '< 0.15 m³';
    recommendedVehicle = 'Bike / Hatchback Pickup';
    suggestedWeightKg = 4;
  } else if (depthProminenceScore < 48) {
    loadTier = 'Medium Household Pile';
    volumeRange = '0.15 – 0.6 m³';
    recommendedVehicle = 'Mini Van / Auto Pickup';
    suggestedWeightKg = 18;
  } else if (depthProminenceScore < 70) {
    loadTier = 'Large Bulk / Furniture Load';
    volumeRange = '0.6 – 2.0 m³';
    recommendedVehicle = 'Light Pickup Truck';
    suggestedWeightKg = 55;
  } else {
    loadTier = 'Full Cleanout / Garden Heap';
    volumeRange = '> 2.0 m³';
    recommendedVehicle = 'Heavy Cargo Truck';
    suggestedWeightKg = 120;
  }

  return {
    foregroundCoveragePct: fgCoveragePct,
    depthProminenceScore,
    loadTier,
    volumeRange,
    recommendedVehicle,
    suggestedWeightKg,
    width,
    height,
    normalizedDepth,
    isDemoFallback,
    modelUsed,
  };
}

// Color map from deep forest/teal (background = 0) -> sage -> warm amber/orange/yellow (foreground = 1)
function depthToThermalRgb(t: number): [number, number, number] {
  const clamped = Math.max(0, Math.min(1, t));
  if (clamped < 0.3) {
    // Deep forest #0D3B3E -> Teal #136F63
    const k = clamped / 0.3;
    return [
      Math.round(13 + (19 - 13) * k),
      Math.round(59 + (111 - 59) * k),
      Math.round(62 + (99 - 62) * k),
    ];
  }
  if (clamped < 0.6) {
    // Teal #136F63 -> Primary Green / Olive #4CA768
    const k = (clamped - 0.3) / 0.3;
    return [
      Math.round(19 + (76 - 19) * k),
      Math.round(111 + (167 - 111) * k),
      Math.round(99 + (104 - 99) * k),
    ];
  }
  if (clamped < 0.82) {
    // Olive -> Warm Orange #F97316
    const k = (clamped - 0.6) / 0.22;
    return [
      Math.round(76 + (249 - 76) * k),
      Math.round(167 + (115 - 167) * k),
      Math.round(104 + (22 - 104) * k),
    ];
  }
  // Warm Orange #F97316 -> Bright Foreground Yellow #FDE047
  const k = (clamped - 0.82) / 0.18;
  return [
    Math.round(249 + (253 - 249) * k),
    Math.round(115 + (224 - 115) * k),
    Math.round(22 + (71 - 22) * k),
  ];
}

async function computeSpatialFallbackDepth(
  photoUrl: string
): Promise<{ width: number; height: number; normalizedDepth: Float32Array }> {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Failed to load photo for depth preview'));
    img.src = photoUrl;
  });

  const w = 192;
  const h = Math.max(108, Math.round((img.naturalHeight / Math.max(1, img.naturalWidth)) * w));
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const ctx = off.getContext('2d');
  if (!ctx) {
    return { width: w, height: h, normalizedDepth: new Float32Array(w * h) };
  }
  ctx.drawImage(img, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);
  const out = new Float32Array(w * h);

  let minV = Infinity;
  let maxV = -Infinity;

  for (let y = 0; y < h; y++) {
    const verticalBias = (y / h) * 0.45; // lower frame closer to camera
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const r = data[idx] / 255;
      const g = data[idx + 1] / 255;
      const b = data[idx + 2] / 255;
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const sat = Math.max(r, g, b) - Math.min(r, g, b);
      const cx = (x - w * 0.5) / (w * 0.5);
      const cy = (y - h * 0.56) / (h * 0.5);
      const centerWeight = Math.max(0, 1 - Math.sqrt(cx * cx + cy * cy) * 0.72);
      const val = centerWeight * 0.52 + verticalBias * 0.65 + sat * 0.28 + (1 - Math.abs(lum - 0.55)) * 0.18;
      const p = y * w + x;
      out[p] = val;
      if (val < minV) minV = val;
      if (val > maxV) maxV = val;
    }
  }

  const span = Math.max(1e-5, maxV - minV);
  for (let i = 0; i < out.length; i++) {
    out[i] = (out[i] - minV) / span;
  }
  return { width: w, height: h, normalizedDepth: out };
}

export function DepthVolumeEstimator({
  photoUrl,
  appliedEstimate,
  onApplyEstimate,
}: DepthVolumeEstimatorProps) {
  const [modelStatus, setModelStatus] = useState<
    'idle' | 'loading' | 'ready' | 'fallback'
  >('idle');
  const [loadProgress, setLoadProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [isEstimating, setIsEstimating] = useState(false);
  const [viewMode, setViewMode] = useState<'thermal' | 'raw'>('thermal');
  const [result, setResult] = useState<DepthEstimateResult | null>(null);
  const heatmapCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setResult(null);
  }, [photoUrl]);

  const ensureDepthPipeline = useCallback(async () => {
    setModelStatus('loading');
    setLoadProgress((p) => (p > 8 ? p : 10));
    setStatusMessage('Loading Depth Anything 3D Vision Model...');

    try {
      if (!cachedDepthPipelinePromise) {
        cachedDepthPipelinePromise = (async () => {
          const transformers = await import('@huggingface/transformers');
          transformers.env.allowLocalModels = false;
          transformers.env.useBrowserCache = true;

          let device: 'webgpu' | 'wasm' = 'wasm';
          const nav = navigator as Navigator & {
            gpu?: { requestAdapter: () => Promise<unknown> };
          };
          if (nav.gpu) {
            try {
              const adapter = await nav.gpu.requestAdapter();
              if (adapter) device = 'webgpu';
            } catch {
              device = 'wasm';
            }
          }

          const progressHandler = (info: { status?: string; progress?: number }) => {
            if (typeof info.progress === 'number') {
              setLoadProgress(Math.min(99, Math.max(10, Math.round(info.progress))));
            } else if (info.status === 'ready') {
              setLoadProgress(100);
            }
          };

          const tryLoad = async (modelId: string, dev: 'webgpu' | 'wasm') => {
            return (await transformers.pipeline('depth-estimation', modelId, {
              device: dev,
              progress_callback: progressHandler,
            })) as unknown as DepthPipelineFn;
          };

          const candidateModels = [
            'en970/depth-anything-v3-small-onnx',
            'onnx-community/depth-anything-v2-small',
          ];

          for (const modelId of candidateModels) {
            try {
              const pipe = await tryLoad(modelId, device);
              return {
                pipe,
                modelId,
                backend: device === 'webgpu' ? 'WebGPU' : 'WASM',
              };
            } catch {
              if (device === 'webgpu') {
                try {
                  const pipe = await tryLoad(modelId, 'wasm');
                  return { pipe, modelId, backend: 'WASM' };
                } catch {
                  // Try next fallback model checkpoint
                }
              }
            }
          }

          throw new Error('Unable to initialize ONNX depth checkpoint in browser.');
        })();
      }

      const loaded = await cachedDepthPipelinePromise;
      setLoadProgress(100);
      setModelStatus('ready');
      setStatusMessage(`${loaded.modelId} (${loaded.backend} · cached locally)`);
      return loaded;
    } catch (err) {
      cachedDepthPipelinePromise = null;
      console.warn('[DepthVolumeEstimator] Using spatial fallback:', err);
      setModelStatus('fallback');
      setStatusMessage(
        'WebGPU/WASM ONNX model unavailable in this browser environment — Demo Depth Estimation Fallback active.'
      );
      return null;
    }
  }, []);

  const renderDepthCanvas = useCallback(() => {
    const canvas = heatmapCanvasRef.current;
    if (!canvas || !result) return;
    const { width, height, normalizedDepth } = result;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const imgData = ctx.createImageData(width, height);
    const buf = imgData.data;

    for (let i = 0; i < normalizedDepth.length; i++) {
      const val = normalizedDepth[i];
      const p = i * 4;
      if (viewMode === 'raw') {
        const g = Math.round(Math.max(0, Math.min(1, val)) * 255);
        buf[p] = g;
        buf[p + 1] = g;
        buf[p + 2] = g;
        buf[p + 3] = 255;
      } else {
        const [r, g, b] = depthToThermalRgb(val);
        buf[p] = r;
        buf[p + 1] = g;
        buf[p + 2] = b;
        buf[p + 3] = 255;
      }
    }

    ctx.putImageData(imgData, 0, 0);
  }, [result, viewMode]);

  useEffect(() => {
    renderDepthCanvas();
  }, [renderDepthCanvas]);

  const handleEstimateVolume = async () => {
    if (!photoUrl) return;
    setIsEstimating(true);
    try {
      const loaded = await ensureDepthPipeline();
      if (loaded) {
        const output = await loaded.pipe(photoUrl);
        const tensor = output.predicted_depth;
        const dims = tensor?.dims ?? [];
        const h = dims.length >= 2 ? dims[dims.length - 2] : output.depth?.height || 192;
        const w = dims.length >= 2 ? dims[dims.length - 1] : output.depth?.width || 256;
        const rawArr = tensor?.data ?? [];

        const normalized = new Float32Array(w * h);
        let minD = Infinity;
        let maxD = -Infinity;
        for (let i = 0; i < normalized.length && i < rawArr.length; i++) {
          const v = Number(rawArr[i]);
          if (v < minD) minD = v;
          if (v > maxD) maxD = v;
        }
        const span = Math.max(1e-5, maxD - minD);
        for (let i = 0; i < normalized.length && i < rawArr.length; i++) {
          normalized[i] = (Number(rawArr[i]) - minD) / span;
        }

        const classified = classifyDepthMetrics(
          normalized,
          w,
          h,
          false,
          `${loaded.modelId} (${loaded.backend})`
        );
        setResult(classified);
      } else {
        const fb = await computeSpatialFallbackDepth(photoUrl);
        const classified = classifyDepthMetrics(
          fb.normalizedDepth,
          fb.width,
          fb.height,
          true,
          'Demo Spatial Depth Fallback'
        );
        setResult(classified);
      }
    } catch {
      const fb = await computeSpatialFallbackDepth(photoUrl);
      const classified = classifyDepthMetrics(
        fb.normalizedDepth,
        fb.width,
        fb.height,
        true,
        'Demo Spatial Depth Fallback'
      );
      setResult(classified);
    } finally {
      setIsEstimating(false);
    }
  };

  return (
    <div className="rounded-2xl bg-[#F7F8F1] border border-[#DCE5D9] p-4 sm:p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#A9C8A5]/35 text-[#174D38] flex items-center justify-center shrink-0">
            <Box className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-heading text-sm font-bold text-[#174D38]">
              3D Pile Volume &amp; Vehicle Size Estimator
            </h3>
            <p className="text-xs text-[#465E51]">
              Analyze depth geometry on your waste photo to estimate load volume and pickup vehicle class.
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={isEstimating}
          onClick={handleEstimateVolume}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#174D38] hover:bg-[#27845A] disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
        >
          {isEstimating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Running 3D Depth AI...</span>
            </>
          ) : (
            <>
              <Layers className="w-4 h-4" />
              <span>Estimate Volume with 3D Depth AI</span>
            </>
          )}
        </button>
      </div>

      {/* Model Loading Progress Bar */}
      {modelStatus === 'loading' && (
        <div className="bg-white border border-[#DCE5D9] rounded-xl p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-[#174D38]">
            <span className="inline-flex items-center gap-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#27845A]" />
              <span>{statusMessage || 'Loading Depth Anything 3D Vision Model...'}</span>
            </span>
            <span className="tabular-nums">{loadProgress}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-[#F7F8F1] border border-[#DCE5D9] overflow-hidden">
            <div
              className="h-full bg-[#27845A] transition-all duration-200"
              style={{ width: `${loadProgress}%` }}
            />
          </div>
        </div>
      )}

      {modelStatus === 'fallback' && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-950 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Side-by-Side Comparison & Spatial Metrics */}
      {result && (
        <div className="space-y-4 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-[#556B5E]">
              Model: {result.modelUsed}
            </span>

            <div className="flex items-center gap-1 p-1 bg-white border border-[#DCE5D9] rounded-xl">
              <button
                type="button"
                onClick={() => setViewMode('thermal')}
                className={`px-3 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                  viewMode === 'thermal'
                    ? 'bg-[#174D38] text-white'
                    : 'text-[#465E51] hover:text-[#174D38]'
                }`}
              >
                Thermal Overlay
              </button>
              <button
                type="button"
                onClick={() => setViewMode('raw')}
                className={`px-3 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                  viewMode === 'raw'
                    ? 'bg-[#174D38] text-white'
                    : 'text-[#465E51] hover:text-[#174D38]'
                }`}
              >
                Raw Depth Map
              </button>
            </div>
          </div>

          {/* Side-by-Side Photo + 3D Depth Heatmap Canvas */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-white border border-[#DCE5D9] rounded-xl p-2.5 space-y-1.5">
              <p className="text-[11px] font-semibold text-[#174D38]">
                Original Waste Photo
              </p>
              <div className="h-44 rounded-lg overflow-hidden bg-[#F7F8F1] flex items-center justify-center">
                <img
                  src={photoUrl}
                  alt="Original waste pile"
                  className="w-full h-full object-contain"
                />
              </div>
            </div>

            <div className="bg-white border border-[#DCE5D9] rounded-xl p-2.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold text-[#174D38]">
                  3D Depth Heatmap Canvas
                </p>
                <span className="text-[10px] text-[#556B5E]">
                  {viewMode === 'thermal' ? 'Yellow = Foreground · Teal = Back' : 'Light = Near · Dark = Far'}
                </span>
              </div>
              <div className="h-44 rounded-lg overflow-hidden bg-[#0D3B3E] flex items-center justify-center">
                <canvas
                  ref={heatmapCanvasRef}
                  className="w-full h-full object-contain"
                />
              </div>
            </div>
          </div>

          {/* Foreground Segmentation & Vehicle Recommendation */}
          <div className="bg-white border border-[#DCE5D9] rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#174D38]">
                AI Spatial Estimate ({result.isDemoFallback ? 'Demo Fallback' : 'In-Browser ONNX'})
              </span>
              <span className="text-[11px] font-semibold text-[#27845A] tabular-nums">
                Foreground Coverage: {result.foregroundCoveragePct}% · Depth Prominence:{' '}
                {result.depthProminenceScore}%
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="rounded-xl bg-[#F7F8F1] border border-[#DCE5D9] p-3">
                <p className="text-[11px] text-[#556B5E]">Estimated Load Tier</p>
                <p className="text-xs font-bold text-[#174D38] mt-0.5">
                  {result.loadTier}
                </p>
              </div>
              <div className="rounded-xl bg-[#F7F8F1] border border-[#DCE5D9] p-3">
                <p className="text-[11px] text-[#556B5E]">Approx. Volume &amp; Weight</p>
                <p className="text-xs font-bold text-[#174D38] mt-0.5 tabular-nums">
                  {result.volumeRange} (~{result.suggestedWeightKg} kg)
                </p>
              </div>
              <div className="rounded-xl bg-[#A9C8A5]/25 border border-[#A9C8A5] p-3">
                <p className="text-[11px] text-[#174D38]">Recommended Vehicle</p>
                <p className="text-xs font-bold text-[#174D38] mt-0.5 flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#27845A] shrink-0" />
                  <span>{result.recommendedVehicle}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              {appliedEstimate ? (
                <p className="text-xs font-semibold text-[#27845A] inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    Applied: {appliedEstimate.estimatedWeightKg} kg · {appliedEstimate.recommendedVehicle}
                  </span>
                </p>
              ) : (
                <p className="text-[11px] text-[#556B5E]">
                  Apply this spatial estimate to auto-fill your booking weight and vehicle requirement.
                </p>
              )}

              <button
                type="button"
                onClick={() =>
                  onApplyEstimate({
                    estimatedWeightKg: result.suggestedWeightKg,
                    estimatedVolumeLabel: `${result.loadTier} (${result.volumeRange})`,
                    recommendedVehicle: result.recommendedVehicle,
                  })
                }
                className="px-4 py-2 rounded-xl bg-[#27845A] hover:bg-[#174D38] text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
              >
                Apply Estimated Quantity &amp; Vehicle Size
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
