import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Loader2,
  Radar,
  RefreshCw,
  ShieldAlert,
  Trash2,
  Truck,
  Upload,
} from 'lucide-react';
import { useEcoSort } from '../context/EcoSortContext';
import { OFFLINE_MODE_BADGE, scanWasteImage } from '../services/geminiService';
import { ScanHistoryItem } from '../types/ecosort';
import { MultiItemRadar } from '../components/scanner/MultiItemRadar';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_BYTES = 6 * 1024 * 1024;

export function AIScannerPage() {
  const { scans, addScanResult, navigate, showToast, geminiConfigured } =
    useEcoSort();

  const [scannerMode, setScannerMode] = useState<'deep' | 'radar'>('deep');
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [mimeType, setMimeType] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [dragActive, setDragActive] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [activeResult, setActiveResult] = useState<ScanHistoryItem | null>(
    scans[0] ?? null
  );

  const handleFile = (file: File | undefined) => {
    setErrorMsg('');
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type)) {
      setErrorMsg('Please upload a JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setErrorMsg('Image exceeds 6 MB limit. Please choose a smaller photo.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      setPreviewUrl(result);
      setMimeType(file.type);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  const clearPhoto = () => {
    setPreviewUrl('');
    setMimeType('');
    setErrorMsg('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const analyzeImage = async (
    targetUrl: string,
    targetMime: string,
    targetNotes: string
  ) => {
    if (!targetUrl || !targetMime) {
      setErrorMsg('Please upload an image first.');
      return;
    }
    setIsScanning(true);
    setErrorMsg('');

    try {
      const { result: analysis, source } = await scanWasteImage({
        imageBase64: targetUrl,
        mimeType: targetMime,
        notes: targetNotes,
      });

      const saved = addScanResult({
        ...analysis,
        imagePreview: targetUrl,
        notes: targetNotes.trim() || undefined,
        source,
      });
      setActiveResult(saved);
      showToast(
        saved.isAmbiguous
          ? 'Photo unclear — please upload a sharper image'
          : source === 'offline'
            ? `Offline Eco-Guide scan: ${saved.objectName} (+20 Eco Points)`
            : `Identified: ${saved.objectName} (+20 Eco Points)`,
        saved.isAmbiguous ? 'warning' : 'success'
      );
    } finally {
      setIsScanning(false);
    }
  };

  const runAnalysis = async () => {
    await analyzeImage(previewUrl, mimeType, notes);
  };

  const handleDeepInspectFromRadar = async (
    croppedDataUrl: string,
    croppedMime: string,
    contextHint: string
  ) => {
    setScannerMode('deep');
    setPreviewUrl(croppedDataUrl);
    setMimeType(croppedMime);
    setNotes(contextHint);
    showToast('Cropped object sent to Gemini Deep Scan', 'info');
    await analyzeImage(croppedDataUrl, croppedMime, contextHint);
  };

  return (
    <div className="space-y-6">
      {/* Header & Dual-Mode Segmented Toggle */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#173B2D]">
              AI Waste Scanner
            </h1>
            <p className="text-sm text-[#4C5E52] mt-1">
              {scannerMode === 'deep'
                ? 'Upload a photo of packaging, electronics, or household waste for structured Gemini vision classification.'
                : 'Detect multiple mixed waste items simultaneously in-browser with bounding boxes and stream mapping.'}
            </p>
          </div>
          {(geminiConfigured === false || activeResult?.source === 'offline') && (
            <div className="text-xs font-semibold text-[#174D38] bg-[#F7F8F1] border border-[#A9C8A5] rounded-full px-4 py-2">
              {OFFLINE_MODE_BADGE}
            </div>
          )}
        </div>

        {/* Segmented Dual-Mode Toggle */}
        <div
          className="inline-flex flex-wrap sm:flex-nowrap items-center gap-1.5 p-1.5 bg-white border border-[#D4DDD0] rounded-full self-start"
          role="tablist"
          aria-label="Scanner Mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={scannerMode === 'deep'}
            onClick={() => setScannerMode('deep')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              scannerMode === 'deep'
                ? 'bg-[#173B2D] text-white'
                : 'text-[#4C5E52] hover:text-[#173B2D]'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Single Item Deep Scan (Gemini AI)</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={scannerMode === 'radar'}
            onClick={() => setScannerMode('radar')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              scannerMode === 'radar'
                ? 'bg-[#27845A] text-white'
                : 'text-[#4C5E52] hover:text-[#173B2D]'
            }`}
          >
            <Radar className="w-3.5 h-3.5" />
            <span>Live Multi-Item Radar (Edge Vision Model)</span>
          </button>
        </div>
      </div>

      {scannerMode === 'radar' ? (
        <MultiItemRadar onDeepInspect={handleDeepInspectFromRadar} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Upload & Controls Panel */}
          <div className="lg:col-span-5 bg-white border border-[#D4DDD0] rounded-[26px] p-5 sm:p-6 space-y-4">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => handleFile(e.target.files?.[0])}
            className="hidden"
            id="waste-scan-upload"
          />

          {!previewUrl ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={`border-2 border-dashed rounded-[22px] p-8 text-center transition-colors cursor-pointer space-y-3 ${
                dragActive
                  ? 'border-[#173B2D] bg-[#C4D6B0]/35'
                  : 'border-[#D4DDD0] bg-[#F4F3EB] hover:border-[#173B2D]'
              }`}
            >
              <div className="w-12 h-12 rounded-full bg-white border border-[#D4DDD0] flex items-center justify-center mx-auto text-[#173B2D]">
                <Upload className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-[#173B2D]">
                  Drop a waste photo here or click to browse
                </p>
                <p className="text-xs text-[#556B5E]">
                  Supports JPEG, PNG, or WebP up to 6 MB
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="relative rounded-[22px] overflow-hidden border border-[#D4DDD0] bg-[#F4F3EB] aspect-[4/3]">
                <img
                  src={previewUrl}
                  alt="Uploaded waste item preview"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[#173B2D] bg-[#F4F3EB] border border-[#D4DDD0] rounded-full hover:border-[#173B2D] cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Re-upload</span>
                </button>
                <button
                  type="button"
                  onClick={clearPhoto}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-rose-800 bg-[#FCEEEE] border border-[#E5989B] rounded-full hover:bg-rose-100 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="scan-notes"
              className="block text-xs font-bold text-[#1A261E] mb-1"
            >
              Optional Context (e.g., grease, resin code, battery condition)
            </label>
            <input
              id="scan-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Base has grease stains, or resin #5 printed on bottom"
              className="w-full px-4 py-2.5 text-sm rounded-full border border-[#D4DDD0] bg-[#F4F3EB] focus:bg-white focus:outline-none focus:border-[#173B2D]"
            />
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="p-3 rounded-2xl bg-[#FCEEEE] border border-[#E5989B] text-xs font-semibold text-rose-900"
            >
              {errorMsg}
            </div>
          )}

          <button
            type="button"
            disabled={!previewUrl || isScanning}
            onClick={runAnalysis}
            className="w-full py-3 rounded-full bg-[#F5DC73] hover:bg-[#ECD056] disabled:opacity-50 disabled:cursor-not-allowed text-[#1A261E] border border-[#1E2B22]/15 text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {isScanning ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Analyzing with Gemini Vision...</span>
              </>
            ) : (
              <>
                <Camera className="w-4 h-4" />
                <span>Identify Waste Item</span>
              </>
            )}
          </button>
        </div>

        {/* Structured Result Panel */}
        <div className="lg:col-span-7 space-y-5">
          {activeResult ? (
            <div className="bg-white border border-[#D4DDD0] rounded-[26px] p-6 space-y-5">
              {activeResult.isAmbiguous ? (
                <div className="rounded-2xl bg-amber-50 border border-amber-200 p-5 space-y-2">
                  <div className="flex items-center gap-2 text-amber-900 font-heading font-semibold text-base">
                    <AlertTriangle className="w-5 h-5" />
                    <span>Unclear Photo — Please Re-upload</span>
                  </div>
                  <p className="text-sm text-amber-900/90 leading-relaxed">
                    {activeResult.clarityMessage ||
                      'The uploaded image is too blurry or ambiguous to classify safely. Please upload a clearer, well-lit photo.'}
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[#E8EFE6]">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#27845A]">
                        <span>{activeResult.wasteCategory}</span>
                        <span aria-hidden="true">·</span>
                        <span>{activeResult.classificationStatus}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#556B5E]">
                          {activeResult.isDemoSeed
                            ? 'Demo Seed Sample'
                            : activeResult.source === 'offline'
                              ? 'Offline Eco-Guide'
                              : 'Live Gemini Scan'}
                        </span>
                      </div>
                      <h2 className="font-heading text-2xl font-bold text-[#174D38] mt-1">
                        {activeResult.objectName}
                      </h2>
                      <p className="text-sm text-[#465E51] mt-0.5">
                        Material: {activeResult.materialType}
                      </p>
                    </div>
                  </div>

                  {/* Disposal Verdict */}
                  <div className="rounded-xl bg-[#F7F8F1] border border-[#DCE5D9] p-4 flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#27845A] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-[#174D38]">
                        Recommended Disposal Method
                      </p>
                      <p className="text-sm text-[#1E3028] mt-0.5 leading-relaxed">
                        {activeResult.disposalMethod}
                      </p>
                    </div>
                  </div>

                  {/* Step-by-Step Preparation */}
                  <div className="space-y-2">
                    <h3 className="font-heading text-sm font-bold text-[#174D38]">
                      Preparation Steps
                    </h3>
                    <ol className="space-y-2">
                      {activeResult.preparationSteps.map((step, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2.5 text-sm text-[#1E3028] bg-[#F7F8F1]/70 rounded-xl px-3.5 py-2.5 border border-[#E8EFE6]"
                        >
                          <span className="text-xs font-bold text-[#27845A] tabular-nums pt-0.5">
                            {String(i + 1).padStart(2, '0')}.
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* Contamination & Precautions */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {activeResult.contaminationWarning && (
                      <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 space-y-1">
                        <p className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                          <AlertTriangle className="w-4 h-4" />
                          <span>Contamination Warning</span>
                        </p>
                        <p className="text-xs text-amber-900/90 leading-relaxed">
                          {activeResult.contaminationWarning}
                        </p>
                      </div>
                    )}

                    <div className="rounded-xl bg-[#F7F8F1] border border-[#DCE5D9] p-4 space-y-1">
                      <p className="text-xs font-bold text-[#174D38] flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4 text-[#27845A]" />
                        <span>Precautions & Local Rules</span>
                      </p>
                      <p className="text-xs text-[#465E51] leading-relaxed">
                        {activeResult.precautions?.[0] || activeResult.localRuleReminder}
                      </p>
                      <p className="text-[11px] text-[#556B5E] pt-1">
                        {activeResult.localRuleReminder}
                      </p>
                    </div>
                  </div>

                  {/* Environmental Impact + Next Action */}
                  <div className="pt-2 border-t border-[#E8EFE6] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="text-xs text-[#465E51] leading-relaxed max-w-md">
                      <strong className="text-[#174D38]">Impact: </strong>
                      {activeResult.environmentalImpact}
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate('book')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#27845A] hover:bg-[#174D38] text-white text-xs font-semibold shrink-0 cursor-pointer"
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>Book Collection</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="bg-white border border-[#DCE5D9] rounded-2xl p-10 text-center text-sm text-[#556B5E]">
              Upload a waste photo to inspect structured recycling guidance.
            </div>
          )}

          {/* Scan History */}
          <div className="bg-white border border-[#DCE5D9] rounded-2xl p-5 space-y-3">
            <h3 className="font-heading text-sm font-bold text-[#174D38]">
              Scan History ({scans.length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {scans.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveResult(s)}
                  className={`text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                    activeResult?.id === s.id
                      ? 'bg-[#A9C8A5]/20 border-[#27845A]'
                      : 'bg-[#F7F8F1] border-[#E8EFE6] hover:border-[#A9C8A5]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#174D38] truncate">
                      {s.objectName}
                    </p>
                    <span className="text-[10px] text-[#556B5E] shrink-0">
                      {s.isDemoSeed ? 'Demo' : 'Live'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#465E51] mt-0.5">
                    {s.wasteCategory} · {s.classificationStatus}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      )}
    </div>
  );
}
