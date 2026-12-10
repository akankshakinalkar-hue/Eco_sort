import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Sparkles,
  Trash2,
  Truck,
  Upload,
} from 'lucide-react';
import { useEcoSort } from '../context/EcoSortContext';
import { DepthVolumeEstimator } from '../components/booking/DepthVolumeEstimator';
import { CollectionBooking, CollectionWasteType } from '../types/ecosort';

const WASTE_TYPES: CollectionWasteType[] = [
  'Wet Waste',
  'Dry Waste',
  'Plastic',
  'Paper & Cardboard',
  'E-Waste',
  'Batteries',
  'Old Furniture',
  'Household Appliances',
  'Bulk Waste',
  'Garden Waste',
];

const TIME_SLOTS = [
  '08:00 AM – 10:00 AM',
  '09:00 AM – 12:00 PM',
  '02:00 PM – 05:00 PM',
  '05:00 PM – 07:30 PM',
];

function createDemoWastePileImage(): string {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 420;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Soft courtyard backdrop & floor plane
  const wallGrad = ctx.createLinearGradient(0, 0, 0, 260);
  wallGrad.addColorStop(0, '#E8EDE4');
  wallGrad.addColorStop(1, '#D3DDD0');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, 640, 260);

  const floorGrad = ctx.createLinearGradient(0, 240, 0, 420);
  floorGrad.addColorStop(0, '#C4CBBF');
  floorGrad.addColorStop(1, '#A6B0A0');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, 240, 640, 180);

  // Drop shadow under pile
  ctx.fillStyle = 'rgba(23, 77, 56, 0.22)';
  ctx.beginPath();
  ctx.ellipse(320, 355, 195, 34, 0, 0, Math.PI * 2);
  ctx.fill();

  // Stacked cardboard box 1
  ctx.fillStyle = '#C99E67';
  ctx.fillRect(155, 195, 185, 145);
  ctx.fillStyle = '#B58952';
  ctx.fillRect(310, 195, 30, 145);
  ctx.strokeStyle = '#8F6839';
  ctx.lineWidth = 2;
  ctx.strokeRect(155, 195, 185, 145);

  // Stacked smaller box on top
  ctx.fillStyle = '#D7AF78';
  ctx.fillRect(210, 118, 125, 82);
  ctx.strokeRect(210, 118, 125, 82);

  // Green & blue recycling bags / bin in foreground
  ctx.fillStyle = '#27845A';
  ctx.beginPath();
  ctx.moveTo(335, 345);
  ctx.quadraticCurveTo(325, 225, 395, 210);
  ctx.quadraticCurveTo(465, 220, 475, 345);
  ctx.closePath();
  ctx.fill();

  // Translucent blue plastic bottle bundle
  ctx.fillStyle = '#7BAFD4';
  ctx.beginPath();
  ctx.roundRect(415, 250, 72, 95, 16);
  ctx.fill();
  ctx.fillStyle = '#4B86B4';
  ctx.fillRect(442, 236, 18, 16);

  return canvas.toDataURL('image/jpeg', 0.9);
}

export function BookCollectionPage() {
  const { createBooking, navigate, showToast } = useEcoSort();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [wasteType, setWasteType] = useState<CollectionWasteType>('Dry Waste');
  const [weightKg, setWeightKg] = useState<string>('5');
  const [photos, setPhotos] = useState<string[]>([]);
  const [activePhotoIdx, setActivePhotoIdx] = useState<number>(0);
  const [appliedDepthEstimate, setAppliedDepthEstimate] = useState<{
    estimatedWeightKg: number;
    estimatedVolumeLabel: string;
    recommendedVehicle: string;
  } | null>(null);
  const [address, setAddress] = useState('42 Maple Courtyard, Sector 4');
  const [preferredDate, setPreferredDate] = useState('2026-12-11');
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[1]);
  const [instructions, setInstructions] = useState('');
  const [error, setError] = useState('');
  const [confirmedBooking, setConfirmedBooking] =
    useState<CollectionBooking | null>(null);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []).slice(0, 3 - photos.length);
    files.forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setPhotos((prev) => [...prev, reader.result as string].slice(0, 3));
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleLoadDemoPile = () => {
    if (photos.length >= 3) return;
    const demoUrl = createDemoWastePileImage();
    if (!demoUrl) return;
    setPhotos((prev) => {
      const next = [...prev, demoUrl].slice(0, 3);
      setActivePhotoIdx(next.length - 1);
      return next;
    });
  };

  const goNext = () => {
    setError('');
    if (step === 1) {
      const parsed = Number(weightKg);
      if (!Number.isFinite(parsed) || parsed <= 0) {
        setError('Please enter a valid estimated weight greater than 0 kg.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    } else if (step === 3) {
      if (!address.trim()) {
        setError('Please enter a pickup address.');
        return;
      }
      if (!preferredDate) {
        setError('Please select a preferred pickup date.');
        return;
      }
      setStep(4);
    }
  };

  const handleConfirm = () => {
    const created = createBooking({
      wasteType,
      estimatedWeightKg: Number(weightKg),
      recommendedVehicle: appliedDepthEstimate?.recommendedVehicle,
      estimatedVolumeLabel: appliedDepthEstimate?.estimatedVolumeLabel,
      photos,
      address: address.trim(),
      preferredDate,
      timeSlot,
      instructions: instructions.trim(),
    });
    setConfirmedBooking(created);
  };

  if (confirmedBooking) {
    return (
      <div className="max-w-2xl mx-auto bg-white border border-[#DCE5D9] rounded-2xl p-8 text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-[#A9C8A5]/30 text-[#174D38] flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#27845A]">
            Demo Dispatch Scheduled
          </p>
          <h1 className="font-heading text-2xl font-bold text-[#174D38]">
            Booking Confirmed: {confirmedBooking.bookingCode}
          </h1>
          <p className="text-sm text-[#465E51]">
            {confirmedBooking.wasteType} ({confirmedBooking.estimatedWeightKg} kg) scheduled for{' '}
            <span className="tabular-nums font-medium">{confirmedBooking.preferredDate}</span> ·{' '}
            {confirmedBooking.timeSlot}.
          </p>
        </div>

        <div className="rounded-xl bg-[#F7F8F1] border border-[#DCE5D9] p-4 text-xs text-[#465E51] text-left space-y-1.5">
          <p>
            <strong className="text-[#174D38]">Pickup Address:</strong>{' '}
            {confirmedBooking.address}
          </p>
          {confirmedBooking.recommendedVehicle && (
            <p>
              <strong className="text-[#174D38]">3D Depth Vehicle Match:</strong>{' '}
              {confirmedBooking.recommendedVehicle}
              {confirmedBooking.estimatedVolumeLabel
                ? ` · ${confirmedBooking.estimatedVolumeLabel}`
                : ''}
            </p>
          )}
          <p>
            <strong className="text-[#174D38]">Demo Mode Notice:</strong> Dispatch simulation is active locally. Switch to the Provider role in the top bar to accept and advance this pickup!
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('bookings')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#174D38] text-white text-sm font-semibold cursor-pointer"
          >
            <ClipboardList className="w-4 h-4" />
            <span>View My Bookings</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setConfirmedBooking(null);
              setStep(1);
              setPhotos([]);
              setActivePhotoIdx(0);
              setAppliedDepthEstimate(null);
              setInstructions('');
            }}
            className="px-5 py-2.5 rounded-xl bg-[#F7F8F1] border border-[#DCE5D9] text-[#174D38] text-sm font-semibold cursor-pointer"
          >
            Book Another Pickup
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#174D38]">
          Book Waste Collection
        </h1>
        <p className="text-sm text-[#465E51] mt-1">
          Schedule a doorstep pickup in 4 steps. Running with simulated dispatch in Demo Mode.
        </p>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { num: 1, label: 'Category' },
          { num: 2, label: 'Photos' },
          { num: 3, label: 'Schedule' },
          { num: 4, label: 'Review' },
        ].map((s) => (
          <div
            key={s.num}
            className={`p-3 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
              step === s.num
                ? 'bg-[#174D38] text-white border-[#174D38]'
                : step > s.num
                  ? 'bg-[#A9C8A5]/30 text-[#174D38] border-[#A9C8A5]'
                  : 'bg-white text-[#556B5E] border-[#DCE5D9]'
            }`}
          >
            <span className="tabular-nums">0{s.num}</span>
            <span className="truncate">{s.label}</span>
          </div>
        ))}
      </div>

      <div className="bg-white border border-[#DCE5D9] rounded-2xl p-6 space-y-5">
        {error && (
          <div
            role="alert"
            className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-800"
          >
            {error}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold text-[#1E3028] mb-2">
                1. Select Waste Category
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {WASTE_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setWasteType(type)}
                    className={`p-3 rounded-xl border text-left text-xs font-semibold transition-colors cursor-pointer ${
                      wasteType === type
                        ? 'bg-[#174D38] text-white border-[#174D38]'
                        : 'bg-[#F7F8F1] text-[#1E3028] border-[#DCE5D9] hover:border-[#27845A]'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="bk-weight"
                className="block text-xs font-semibold text-[#1E3028] mb-1"
              >
                Estimated Weight (kg)
              </label>
              <input
                id="bk-weight"
                type="number"
                min="0.5"
                step="0.5"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="w-full sm:w-48 px-3.5 py-2.5 text-sm rounded-xl border border-[#DCE5D9] bg-[#F7F8F1] focus:bg-white focus:outline-none focus:border-[#27845A] tabular-nums"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-heading text-base font-bold text-[#174D38]">
                  Upload Waste Photos &amp; 3D Volume Estimate
                </h2>
                <p className="text-xs text-[#556B5E] mt-0.5">
                  Upload up to 3 photos, then run 3D Depth AI to estimate load volume and pickup vehicle class.
                </p>
              </div>
              {photos.length < 3 && (
                <button
                  type="button"
                  onClick={handleLoadDemoPile}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F7F8F1] border border-[#DCE5D9] hover:border-[#27845A] text-xs font-semibold text-[#174D38] cursor-pointer shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#27845A]" />
                  <span>Load Demo Waste Pile Photo</span>
                </button>
              )}
            </div>

            <label className="flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-dashed border-[#DCE5D9] bg-[#F7F8F1] hover:border-[#27845A] cursor-pointer space-y-2">
              <Upload className="w-6 h-6 text-[#27845A]" />
              <span className="text-xs font-semibold text-[#174D38]">
                Click to select photos ({photos.length}/3)
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>

            {photos.length > 0 && (
              <>
                <div className="grid grid-cols-3 gap-3">
                  {photos.map((src, i) => {
                    const isSelected = i === Math.min(activePhotoIdx, photos.length - 1);
                    return (
                      <div
                        key={i}
                        onClick={() => setActivePhotoIdx(i)}
                        className={`relative rounded-xl overflow-hidden border-2 aspect-square bg-[#F7F8F1] cursor-pointer transition-all ${
                          isSelected
                            ? 'border-[#27845A] ring-2 ring-[#A9C8A5]/50'
                            : 'border-[#DCE5D9] hover:border-[#A9C8A5]'
                        }`}
                      >
                        <img
                          src={src}
                          alt={`Waste upload ${i + 1}`}
                          className="w-full h-full object-cover"
                        />
                        {photos.length > 1 && (
                          <span
                            className={`absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                              isSelected
                                ? 'bg-[#174D38] text-white'
                                : 'bg-white/90 text-[#174D38]'
                            }`}
                          >
                            {isSelected ? '3D Target' : `Photo ${i + 1}`}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPhotos((prev) => {
                              const next = prev.filter((_, idx) => idx !== i);
                              setActivePhotoIdx((cur) =>
                                Math.max(0, Math.min(cur, next.length - 1))
                              );
                              if (next.length === 0) {
                                setAppliedDepthEstimate(null);
                              }
                              return next;
                            });
                          }}
                          aria-label="Remove photo"
                          className="absolute top-1.5 right-1.5 p-1 rounded-lg bg-white/90 text-rose-700 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>

                <DepthVolumeEstimator
                  photoUrl={photos[Math.min(activePhotoIdx, photos.length - 1)]}
                  appliedEstimate={appliedDepthEstimate}
                  onApplyEstimate={(est) => {
                    setWeightKg(String(est.estimatedWeightKg));
                    setAppliedDepthEstimate(est);
                    showToast(
                      `Applied AI estimate: ${est.estimatedWeightKg} kg · ${est.recommendedVehicle}`,
                      'success'
                    );
                  }}
                />
              </>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div>
              <label
                htmlFor="bk-address"
                className="block text-xs font-semibold text-[#1E3028] mb-1"
              >
                Pickup Address
              </label>
              <input
                id="bk-address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street, apartment, landmark"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#DCE5D9] bg-[#F7F8F1] focus:bg-white focus:outline-none focus:border-[#27845A]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="bk-date"
                  className="block text-xs font-semibold text-[#1E3028] mb-1"
                >
                  Preferred Date
                </label>
                <input
                  id="bk-date"
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#DCE5D9] bg-[#F7F8F1] focus:bg-white focus:outline-none focus:border-[#27845A]"
                />
              </div>

              <div>
                <label
                  htmlFor="bk-slot"
                  className="block text-xs font-semibold text-[#1E3028] mb-1"
                >
                  Time Slot
                </label>
                <select
                  id="bk-slot"
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#DCE5D9] bg-[#F7F8F1] focus:bg-white focus:outline-none focus:border-[#27845A]"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="bk-notes"
                className="block text-xs font-semibold text-[#1E3028] mb-1"
              >
                Special Instructions (Optional)
              </label>
              <textarea
                id="bk-notes"
                rows={3}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="Gate code, heavy item handling note, or call on arrival..."
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#DCE5D9] bg-[#F7F8F1] focus:bg-white focus:outline-none focus:border-[#27845A]"
              />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#174D38]">
              Review & Confirm Collection
            </h2>
            <div className="rounded-xl bg-[#F7F8F1] border border-[#DCE5D9] p-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#556B5E]">Waste Category</span>
                <span className="font-semibold text-[#174D38]">{wasteType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#556B5E]">Estimated Weight</span>
                <span className="font-semibold tabular-nums">{weightKg} kg</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#556B5E]">Pickup Date & Slot</span>
                <span className="font-semibold tabular-nums">
                  {preferredDate} · {timeSlot}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#556B5E] shrink-0">Address</span>
                <span className="font-semibold text-right">{address}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#556B5E]">Attached Photos</span>
                <span className="font-semibold tabular-nums">{photos.length}</span>
              </div>
              {appliedDepthEstimate && (
                <>
                  <div className="flex justify-between gap-4 pt-2 border-t border-[#DCE5D9]">
                    <span className="text-[#556B5E]">AI Spatial Volume</span>
                    <span className="font-semibold text-[#174D38] text-right">
                      {appliedDepthEstimate.estimatedVolumeLabel}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-[#556B5E]">Recommended Vehicle</span>
                    <span className="font-semibold text-[#27845A] inline-flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5" />
                      {appliedDepthEstimate.recommendedVehicle}
                    </span>
                  </div>
                </>
              )}
            </div>

            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 shrink-0" />
              <span>
                Demo Mode: This booking uses simulated local dispatch and awards +30 pending Eco Points.
              </span>
            </div>
          </div>
        )}

        {/* Wizard Controls */}
        <div className="pt-4 border-t border-[#E8EFE6] flex items-center justify-between">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((prev) => (prev > 1 ? ((prev - 1) as 1 | 2 | 3 | 4) : prev))}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#DCE5D9] text-sm font-semibold text-[#465E51] disabled:opacity-40 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={goNext}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#27845A] hover:bg-[#174D38] text-white text-sm font-semibold cursor-pointer"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleConfirm}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#174D38] hover:bg-[#27845A] text-white text-sm font-semibold cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Confirm Booking</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
