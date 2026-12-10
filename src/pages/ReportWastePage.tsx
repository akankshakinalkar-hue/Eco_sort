import React, { FormEvent, useState } from 'react';
import { Flag, MapPin, Upload } from 'lucide-react';
import { useEcoSort } from '../context/EcoSortContext';
import { WasteReportIssue } from '../types/ecosort';

const ISSUE_CATEGORIES: WasteReportIssue[] = [
  'Uncollected Garbage',
  'Overflowing Bins',
  'Illegal Dumping',
  'Open Waste Burning',
  'Damaged Public Dustbins',
];

export function ReportWastePage() {
  const { reports, createReport } = useEcoSort();
  const [issueCategory, setIssueCategory] =
    useState<WasteReportIssue>('Overflowing Bins');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [photo, setPhoto] = useState('');
  const [error, setError] = useState('');

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPhoto(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!location.trim()) {
      setError('Please enter the issue location.');
      return;
    }
    if (!description.trim()) {
      setError('Please provide a short description of the waste issue.');
      return;
    }

    createReport({
      issueCategory,
      location: location.trim(),
      description: description.trim(),
      photo: photo || undefined,
    });
    setLocation('');
    setDescription('');
    setPhoto('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#174D38]">
          Report Community Waste Issue
        </h1>
        <p className="text-sm text-[#465E51] mt-1">
          Log overflowing public bins, illegal dumping, or missed pickups and track civic status updates.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white border border-[#DCE5D9] rounded-2xl p-6 space-y-4"
        >
          <h2 className="font-heading text-lg font-bold text-[#174D38]">
            Submit New Report
          </h2>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold mb-1">
              Issue Category
            </label>
            <select
              value={issueCategory}
              onChange={(e) =>
                setIssueCategory(e.target.value as WasteReportIssue)
              }
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#DCE5D9] bg-[#F7F8F1]"
            >
              {ISSUE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              Location / Landmark
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Oak Ave Park Entrance"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#DCE5D9] bg-[#F7F8F1]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the volume, safety hazard, or how long it has been uncollected..."
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#DCE5D9] bg-[#F7F8F1]"
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#DCE5D9] bg-[#F7F8F1] text-xs font-semibold text-[#174D38] cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>{photo ? 'Photo Attached' : 'Attach Photo'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhoto}
                className="hidden"
              />
            </label>
            {photo && (
              <span className="text-xs text-[#27845A] font-medium">Ready</span>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#174D38] hover:bg-[#27845A] text-white text-sm font-semibold cursor-pointer"
          >
            Submit Waste Report (+35 Eco Points)
          </button>
        </form>

        {/* Community Tracker */}
        <div className="lg:col-span-7 space-y-3.5">
          <h2 className="font-heading text-lg font-bold text-[#174D38]">
            Community Reports Tracker ({reports.length})
          </h2>

          {reports.map((rpt) => (
            <div
              key={rpt.id}
              className="bg-white border border-[#DCE5D9] rounded-2xl p-5 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#556B5E]">
                    <span className="font-bold text-[#174D38] tabular-nums">
                      {rpt.reportCode}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{rpt.isDemoSeed ? 'Demo Seed' : 'Live Report'}</span>
                  </div>
                  <h3 className="font-heading text-base font-bold text-[#174D38] mt-1 flex items-center gap-1.5">
                    <Flag className="w-4 h-4 text-[#27845A]" />
                    <span>{rpt.issueCategory}</span>
                  </h3>
                </div>

                <span
                  className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                    rpt.status === 'Resolved'
                      ? 'bg-[#A9C8A5]/35 text-[#174D38]'
                      : 'bg-[#F7F8F1] border border-[#DCE5D9] text-[#27845A]'
                  }`}
                >
                  {rpt.status}
                </span>
              </div>

              <p className="text-sm text-[#465E51]">{rpt.description}</p>
              <p className="text-xs text-[#556B5E] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#27845A]" />
                <span>{rpt.location}</span>
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
