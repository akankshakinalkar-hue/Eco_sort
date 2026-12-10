import React, { FormEvent, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Loader2,
  MapPin,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useEcoSort } from '../context/EcoSortContext';
import {
  buildDemoAutoFillDraft,
  draftEcoExchangeListing,
  OFFLINE_MODE_BADGE,
} from '../services/geminiService';
import {
  EcoExchangeDraftResult,
  MarketplaceCategory,
  MarketplaceCondition,
  MarketplaceListing,
} from '../types/ecosort';

const CATEGORIES: MarketplaceCategory[] = [
  'Electronics',
  'Furniture',
  'Books',
  'Clothing',
  'Household Appliances',
  'Toys',
];

const CONDITIONS: MarketplaceCondition[] = ['Like New', 'Good', 'Fair'];
const ALLOWED_IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_BYTES = 6 * 1024 * 1024;

export function EcoExchangePage({
  myListingsOnly = false,
}: {
  myListingsOnly?: boolean;
}) {
  const {
    listings,
    currentUser,
    createListing,
    updateListing,
    deleteListing,
    requestListing,
    markListingClaimed,
    navigate,
    geminiConfigured,
    showToast,
  } = useEcoSort();

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<string>('All');
  const [typeFilter, setTypeFilter] = useState<string>('All');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<MarketplaceListing | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<MarketplaceCategory>('Electronics');
  const [condition, setCondition] = useState<MarketplaceCondition>('Good');
  const [listingType, setListingType] = useState<'Free Donation' | 'Low-Cost Resale'>('Free Donation');
  const [price, setPrice] = useState('0');
  const [location, setLocation] = useState('Sector 4 · Greenwood');
  const [photo, setPhoto] = useState('');
  const [photoMime, setPhotoMime] = useState('');
  const [photoFileName, setPhotoFileName] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [formError, setFormError] = useState('');

  // AI Listing Composer state
  const aiFileInputRef = useRef<HTMLInputElement | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiDraftSource, setAiDraftSource] = useState<'gemini' | 'demo' | null>(null);
  const [aiConditionNotes, setAiConditionNotes] = useState('');
  const [aiPricingReason, setAiPricingReason] = useState('');
  const [aiValidationWarning, setAiValidationWarning] = useState('');

  const [detailItem, setDetailItem] = useState<MarketplaceListing | null>(null);
  const [requestMessage, setRequestMessage] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return listings.filter((item) => {
      if (myListingsOnly && item.ownerId !== (currentUser?.id ?? 'demo-user-01')) {
        return false;
      }
      if (catFilter !== 'All' && item.category !== catFilter) return false;
      if (typeFilter !== 'All' && item.listingType !== typeFilter) return false;
      if (!q) return true;
      return [
        item.title,
        item.description,
        item.category,
        item.location,
        ...(item.tags ?? []),
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [listings, myListingsOnly, currentUser?.id, catFilter, typeFilter, search]);

  const resetComposerAiState = () => {
    setIsAnalyzing(false);
    setAiDraftSource(null);
    setAiConditionNotes('');
    setAiPricingReason('');
    setAiValidationWarning('');
  };

  const openCreate = () => {
    setEditing(null);
    setTitle('');
    setDescription('');
    setCategory('Electronics');
    setCondition('Good');
    setListingType('Free Donation');
    setPrice('0');
    setLocation(currentUser?.city ?? 'Sector 4');
    setPhoto('');
    setPhotoMime('');
    setPhotoFileName('');
    setTags([]);
    setTagInput('');
    setFormError('');
    resetComposerAiState();
    setFormOpen(true);
  };

  const openEdit = (item: MarketplaceListing) => {
    setEditing(item);
    setTitle(item.title);
    setDescription(item.description);
    setCategory(item.category);
    setCondition(item.condition);
    setListingType(item.listingType);
    setPrice(String(item.price));
    setLocation(item.location);
    setPhoto(item.photos[0] ?? '');
    setPhotoMime('image/jpeg');
    setPhotoFileName('');
    setTags(item.tags ?? []);
    setTagInput('');
    setFormError('');
    resetComposerAiState();
    if (item.aiConditionNotes) {
      setAiConditionNotes(item.aiConditionNotes);
    }
    setFormOpen(true);
  };

  const handleSelectedFile = (file: File | undefined) => {
    if (!file) return;
    setFormError('');
    setAiValidationWarning('');

    if (!ALLOWED_IMAGE_MIMES.includes(file.type)) {
      setAiValidationWarning('Please upload a JPEG, PNG, or WebP photo of your item.');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setAiValidationWarning('Photo exceeds the 6 MB limit. Please select a smaller image.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhoto(reader.result);
        setPhotoMime(file.type);
        setPhotoFileName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleSelectedFile(e.target.files?.[0]);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    handleSelectedFile(e.dataTransfer.files?.[0]);
  };

  const applyDraftToForm = (
    draft: EcoExchangeDraftResult,
    source: 'gemini' | 'demo'
  ) => {
    if (draft.isAmbiguousOrProhibited) {
      setAiValidationWarning(
        draft.validationMessage ||
          'This photo looks blurry or shows an item unsuitable for reuse. Please upload a clearer photo of a safe, reusable household item.'
      );
      setAiDraftSource(null);
      return;
    }

    setTitle(draft.title.slice(0, 60));
    setCategory(draft.category);
    setCondition(draft.condition);
    setDescription(draft.description);
    setListingType(draft.listingRecommendation);
    setPrice(
      draft.listingRecommendation === 'Low-Cost Resale'
        ? String(Math.max(1, draft.suggestedPrice || 12))
        : '0'
    );
    setTags(draft.tags.slice(0, 5));
    setAiConditionNotes(draft.conditionNotes);
    setAiPricingReason(draft.pricingOrImpactReason);
    setAiDraftSource(source);
    setAiValidationWarning('');
  };

  const runDemoAutoFill = () => {
    const draft = buildDemoAutoFillDraft(photoFileName || title || 'item');
    applyDraftToForm(draft, 'demo');
    showToast('Demo Auto-Fill populated editable draft fields', 'info');
  };

  const handleAnalyzeItem = async () => {
    if (!photo) {
      setAiValidationWarning('Please upload an item photo above before generating a listing.');
      return;
    }

    setIsAnalyzing(true);
    setAiValidationWarning('');
    setFormError('');

    try {
      const mimeToSend =
        photoMime || (photo.startsWith('data:image/png') ? 'image/png' : 'image/jpeg');
      const { draft, source } = await draftEcoExchangeListing({
        imageBase64: photo,
        mimeType: mimeToSend,
        notes: title.trim() ? `User hint: ${title.trim()}` : undefined,
        fileName: photoFileName || title,
      });

      applyDraftToForm(draft, source === 'gemini' ? 'gemini' : 'demo');
      if (!draft.isAmbiguousOrProhibited) {
        showToast(
          source === 'gemini'
            ? 'AI draft ready — review and edit before posting'
            : 'Offline Eco-Guide draft ready — review and edit before posting',
          source === 'gemini' ? 'success' : 'info'
        );
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const addTag = () => {
    const clean = tagInput.trim().replace(/^#/, '');
    if (!clean) return;
    if (!tags.includes(clean) && tags.length < 6) {
      setTags((prev) => [...prev, clean]);
    }
    setTagInput('');
  };

  const removeTag = (tagToRemove: string) => {
    setTags((prev) => prev.filter((t) => t !== tagToRemove));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!title.trim()) {
      setFormError('Please enter an item name.');
      return;
    }
    if (!description.trim()) {
      setFormError('Please add a brief item description.');
      return;
    }
    const parsedPrice = listingType === 'Free Donation' ? 0 : Math.max(1, Number(price) || 10);
    const cleanedTags = tags.map((t) => t.trim()).filter(Boolean).slice(0, 6);

    if (editing) {
      updateListing(editing.id, {
        title: title.trim(),
        description: description.trim(),
        category,
        condition,
        listingType,
        price: parsedPrice,
        location: location.trim(),
        photos: photo ? [photo] : editing.photos,
        tags: cleanedTags,
        aiConditionNotes: aiConditionNotes.trim() || undefined,
      });
    } else {
      createListing({
        title: title.trim(),
        description: description.trim(),
        category,
        condition,
        listingType,
        price: parsedPrice,
        location: location.trim(),
        photos: photo ? [photo] : [],
        tags: cleanedTags,
        aiConditionNotes: aiConditionNotes.trim() || undefined,
      });
    }
    setFormOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#174D38]">
            {myListingsOnly ? 'My EcoExchange Listings' : 'EcoExchange Marketplace'}
          </h1>
          <p className="text-sm text-[#465E51] mt-1">
            {myListingsOnly
              ? 'Edit your active reuse items, mark donations as claimed, or remove old listings.'
              : 'Donate or trade reusable furniture, electronics, books, and clothing within your community.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => navigate(myListingsOnly ? 'ecoexchange' : 'my-listings')}
            className="px-4 py-2.5 rounded-xl bg-white border border-[#DCE5D9] text-xs font-semibold text-[#174D38] hover:border-[#27845A] cursor-pointer"
          >
            {myListingsOnly ? 'Browse All Items' : 'My Listings'}
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#174D38] hover:bg-[#27845A] text-white text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>List Item</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#DCE5D9] rounded-2xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#556B5E] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search reusable furniture, books, electronics, or tags..."
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-[#DCE5D9] bg-[#F7F8F1] focus:bg-white focus:outline-none focus:border-[#27845A]"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#F7F8F1] border border-[#DCE5D9] rounded-xl shrink-0">
            {['All', 'Free Donation', 'Low-Cost Resale'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  typeFilter === t
                    ? 'bg-white text-[#174D38] shadow-xs'
                    : 'text-[#556B5E]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {['All', ...CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCatFilter(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                catFilter === cat
                  ? 'bg-[#174D38] text-white border-[#174D38]'
                  : 'bg-[#F7F8F1] text-[#1E3028] border-[#DCE5D9] hover:border-[#27845A]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#DCE5D9] rounded-2xl p-10 text-center space-y-3">
          <p className="font-heading text-lg font-semibold text-[#174D38]">
            No EcoExchange listings match your filters
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="px-4 py-2 rounded-xl bg-[#27845A] text-white text-xs font-semibold cursor-pointer"
          >
            Create New Listing
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => {
            const isOwner = item.ownerId === (currentUser?.id ?? 'demo-user-01');
            return (
              <div
                key={item.id}
                onClick={() => setDetailItem(item)}
                className="bg-white border border-[#DCE5D9] hover:border-[#27845A] rounded-2xl overflow-hidden flex flex-col justify-between transition-colors cursor-pointer"
              >
                <div>
                  <div className="h-44 bg-[#F7F8F1] border-b border-[#E8EFE6] flex items-center justify-center overflow-hidden">
                    {item.photos[0] ? (
                      <img
                        src={item.photos[0]}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center text-[#556B5E] gap-1.5">
                        <Package className="w-8 h-8 text-[#27845A]" />
                        <span className="text-xs font-medium">{item.category}</span>
                      </div>
                    )}
                  </div>

                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                      <span className="text-[#27845A]">
                        {item.listingType === 'Free Donation'
                          ? 'Free Donation'
                          : `$${item.price} Resale`}
                      </span>
                      <span className="text-[#556B5E]">{item.status}</span>
                    </div>
                    <h2 className="font-heading text-base font-bold text-[#174D38]">
                      {item.title}
                    </h2>
                    <p className="text-xs text-[#556B5E]">
                      {item.category} · {item.condition}
                    </p>
                    <p className="text-xs text-[#465E51] line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                    {item.tags && item.tags.length > 0 && (
                      <p className="text-[11px] text-[#556B5E] truncate pt-0.5">
                        {item.tags.join(' · ')}
                      </p>
                    )}
                  </div>
                </div>

                <div
                  className="px-5 py-3.5 border-t border-[#E8EFE6] bg-[#F7F8F1]/60 flex items-center justify-between gap-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span className="text-xs text-[#556B5E] flex items-center gap-1 truncate">
                    <MapPin className="w-3.5 h-3.5 text-[#27845A] shrink-0" />
                    <span className="truncate">{item.location}</span>
                  </span>

                  {isOwner ? (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="p-1.5 rounded-lg bg-white border border-[#DCE5D9] text-[#174D38] cursor-pointer"
                        title="Edit listing"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      {item.status !== 'Claimed' && (
                        <button
                          type="button"
                          onClick={() => markListingClaimed(item.id)}
                          className="p-1.5 rounded-lg bg-white border border-[#DCE5D9] text-[#27845A] cursor-pointer"
                          title="Mark as Claimed"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => deleteListing(item.id)}
                        className="p-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 cursor-pointer"
                        title="Delete listing"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setDetailItem(item)}
                      className="px-3 py-1.5 rounded-lg bg-[#174D38] text-white text-xs font-semibold shrink-0 cursor-pointer"
                    >
                      Request Item
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Listing Modal with Automated EcoExchange Listing Composer */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#174D38]/35 backdrop-blur-xs">
          <div className="bg-white border border-[#DCE5D9] rounded-2xl p-6 w-full max-w-2xl max-h-[92vh] overflow-y-auto space-y-5 shadow-xl">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-heading text-lg font-bold text-[#174D38]">
                  {editing ? 'Edit Listing' : 'Create EcoExchange Listing'}
                </h2>
                <p className="text-xs text-[#556B5E]">
                  Upload a photo to auto-compose your listing with AI or enter item details manually.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-[#556B5E] hover:bg-[#F7F8F1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 1. AI Auto-Fill Upload Card */}
            <div className="rounded-2xl bg-[#F7F8F1] border border-[#DCE5D9] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-[#A9C8A5]/35 text-[#174D38] flex items-center justify-center">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-heading text-sm font-bold text-[#174D38]">
                      Auto-Fill Listing with AI
                    </p>
                    <p className="text-[11px] text-[#556B5E]">
                      {geminiConfigured === false
                        ? OFFLINE_MODE_BADGE
                        : 'Multimodal Gemini analysis generates title, condition, description & tags'}
                    </p>
                  </div>
                </div>

                {aiDraftSource && (
                  <span className="px-2.5 py-1 rounded-lg bg-[#A9C8A5]/35 border border-[#A9C8A5] text-[11px] font-semibold text-[#174D38]">
                    {aiDraftSource === 'demo'
                      ? 'Offline Eco-Guide Draft — Review & Edit'
                      : 'AI-Generated Draft — Review & Edit Before Posting'}
                  </span>
                )}
              </div>

              <input
                ref={aiFileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoUpload}
                className="hidden"
                id="ecoexchange-ai-photo"
              />

              {!photo ? (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={handleDrop}
                  onClick={() => aiFileInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      aiFileInputRef.current?.click();
                    }
                  }}
                  className={`border-2 border-dashed rounded-xl p-5 text-center transition-colors cursor-pointer space-y-2 ${
                    dragActive
                      ? 'border-[#27845A] bg-[#A9C8A5]/25'
                      : 'border-[#C9DBC4] bg-white hover:border-[#27845A]'
                  }`}
                >
                  <Upload className="w-5 h-5 text-[#27845A] mx-auto" />
                  <p className="text-xs font-semibold text-[#174D38]">
                    Drop an item photo here or click to select
                  </p>
                  <p className="text-[11px] text-[#556B5E]">
                    JPEG, PNG, or WebP up to 6 MB
                  </p>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row items-center gap-3 bg-white border border-[#DCE5D9] rounded-xl p-3">
                  <img
                    src={photo}
                    alt="Uploaded reusable item preview"
                    className="w-24 h-20 object-cover rounded-lg border border-[#DCE5D9] shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-1 text-center sm:text-left">
                    <p className="text-xs font-semibold text-[#174D38] truncate">
                      {photoFileName || 'Item photo ready for AI analysis'}
                    </p>
                    <p className="text-[11px] text-[#556B5E]">
                      Click &ldquo;Analyze Item &amp; Generate Listing&rdquo; to auto-populate fields below.
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => aiFileInputRef.current?.click()}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F7F8F1] border border-[#DCE5D9] text-[11px] font-semibold text-[#174D38] cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Replace</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPhoto('');
                        setPhotoMime('');
                        setPhotoFileName('');
                        if (aiFileInputRef.current) aiFileInputRef.current.value = '';
                      }}
                      className="p-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 cursor-pointer"
                      aria-label="Remove photo"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={!photo || isAnalyzing}
                  onClick={handleAnalyzeItem}
                  className="flex-1 min-w-[210px] py-2.5 px-4 rounded-xl bg-[#27845A] hover:bg-[#174D38] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Analyzing item condition and details...</span>
                    </>
                  ) : (
                    <>
                      <Camera className="w-4 h-4" />
                      <span>Analyze Item &amp; Generate Listing</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={runDemoAutoFill}
                  className="py-2.5 px-3.5 rounded-xl bg-white border border-[#DCE5D9] hover:border-[#27845A] text-[#174D38] text-xs font-semibold cursor-pointer"
                >
                  Demo Auto-Fill
                </button>
              </div>

              {aiValidationWarning && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-950 flex items-start gap-2"
                >
                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <span>{aiValidationWarning}</span>
                </div>
              )}

              {(aiConditionNotes || aiPricingReason) && (
                <div className="rounded-xl bg-[#A9C8A5]/25 border border-[#A9C8A5] p-3.5 space-y-1.5 text-xs text-[#1E3028]">
                  {aiConditionNotes && (
                    <p>
                      <strong className="text-[#174D38]">AI Condition Assessment:</strong>{' '}
                      {aiConditionNotes}
                    </p>
                  )}
                  {aiPricingReason && (
                    <p className="text-[#465E51]">
                      <strong className="text-[#174D38]">AI Estimate:</strong>{' '}
                      {aiPricingReason}
                    </p>
                  )}
                </div>
              )}
            </div>

            {formError && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800"
              >
                {formError}
              </div>
            )}

            {/* Editable Listing Form */}
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#1E3028] mb-1">
                  Item Name
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Wooden Study Desk"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#DCE5D9] bg-[#F7F8F1] focus:bg-white focus:outline-none focus:border-[#27845A]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1E3028] mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as MarketplaceCategory)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-[#DCE5D9] bg-[#F7F8F1] focus:bg-white focus:outline-none focus:border-[#27845A]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1E3028] mb-1">
                    Condition
                  </label>
                  <select
                    value={condition}
                    onChange={(e) => setCondition(e.target.value as MarketplaceCondition)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-[#DCE5D9] bg-[#F7F8F1] focus:bg-white focus:outline-none focus:border-[#27845A]"
                  >
                    {CONDITIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1E3028] mb-1">
                    Listing Type
                  </label>
                  <select
                    value={listingType}
                    onChange={(e) =>
                      setListingType(
                        e.target.value as 'Free Donation' | 'Low-Cost Resale'
                      )
                    }
                    className="w-full px-3 py-2 text-sm rounded-xl border border-[#DCE5D9] bg-[#F7F8F1] focus:bg-white focus:outline-none focus:border-[#27845A]"
                  >
                    <option value="Free Donation">Free Donation</option>
                    <option value="Low-Cost Resale">Low-Cost Resale</option>
                  </select>
                </div>

                {listingType === 'Low-Cost Resale' && (
                  <div>
                    <label className="block text-xs font-semibold text-[#1E3028] mb-1">
                      Price ($)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-xl border border-[#DCE5D9] bg-[#F7F8F1] focus:bg-white focus:outline-none focus:border-[#27845A] tabular-nums"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1E3028] mb-1">
                  Location
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#DCE5D9] bg-[#F7F8F1] focus:bg-white focus:outline-none focus:border-[#27845A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1E3028] mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe item condition, dimensions, and pickup notes..."
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#DCE5D9] bg-[#F7F8F1] focus:bg-white focus:outline-none focus:border-[#27845A]"
                />
              </div>

              {/* Editable Search Tags */}
              <div>
                <label className="block text-xs font-semibold text-[#1E3028] mb-1">
                  Search Tags (editable)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addTag();
                      }
                    }}
                    placeholder="Add tag (e.g. Solid Wood, Zero-Waste)..."
                    className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-[#DCE5D9] bg-[#F7F8F1] focus:bg-white focus:outline-none focus:border-[#27845A]"
                  />
                  <button
                    type="button"
                    onClick={addTag}
                    className="px-3.5 py-2 rounded-xl bg-[#F7F8F1] border border-[#DCE5D9] hover:border-[#27845A] text-xs font-semibold text-[#174D38] cursor-pointer"
                  >
                    Add Tag
                  </button>
                </div>
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#A9C8A5]/25 border border-[#A9C8A5] text-xs font-medium text-[#174D38]"
                      >
                        <span>{tag}</span>
                        <button
                          type="button"
                          onClick={() => removeTag(tag)}
                          aria-label={`Remove tag ${tag}`}
                          className="text-[#556B5E] hover:text-[#174D38] cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#DCE5D9] text-xs font-semibold text-[#1E3028] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#174D38] hover:bg-[#27845A] text-white text-xs font-semibold cursor-pointer"
                >
                  {editing ? 'Save Changes' : 'Publish Listing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail & Request Item Modal */}
      {detailItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#174D38]/35 backdrop-blur-xs">
          <div className="bg-white border border-[#DCE5D9] rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#27845A]">
                  {detailItem.category} · {detailItem.condition}
                </p>
                <h2 className="font-heading text-xl font-bold text-[#174D38]">
                  {detailItem.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDetailItem(null)}
                className="p-1 text-[#556B5E] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {detailItem.photos[0] && (
              <img
                src={detailItem.photos[0]}
                alt={detailItem.title}
                className="w-full h-48 object-cover rounded-xl border border-[#DCE5D9]"
              />
            )}

            <p className="text-sm text-[#465E51] leading-relaxed">
              {detailItem.description}
            </p>

            {detailItem.aiConditionNotes && (
              <div className="rounded-xl bg-[#A9C8A5]/25 border border-[#A9C8A5] p-3 text-xs text-[#1E3028]">
                <strong className="text-[#174D38]">Condition Note:</strong>{' '}
                {detailItem.aiConditionNotes}
              </div>
            )}

            {detailItem.tags && detailItem.tags.length > 0 && (
              <p className="text-xs text-[#556B5E]">
                <strong>Tags:</strong> {detailItem.tags.join(' · ')}
              </p>
            )}

            <div className="rounded-xl bg-[#F7F8F1] border border-[#DCE5D9] p-3.5 text-xs space-y-1">
              <p>
                <strong>Listed by:</strong> {detailItem.ownerName}
              </p>
              <p>
                <strong>Pickup Area:</strong> {detailItem.location}
              </p>
              <p>
                <strong>Status:</strong> {detailItem.status}
              </p>
            </div>

            {detailItem.status !== 'Claimed' && (
              <div className="space-y-2 pt-2 border-t border-[#E8EFE6]">
                <label className="block text-xs font-semibold text-[#174D38]">
                  Request Item / Contact Lister
                </label>
                <textarea
                  rows={2}
                  value={requestMessage}
                  onChange={(e) => setRequestMessage(e.target.value)}
                  placeholder="Hi! I'd love to pick this up this weekend..."
                  className="w-full px-3 py-2 text-sm rounded-xl border border-[#DCE5D9] bg-[#F7F8F1]"
                />
                <button
                  type="button"
                  disabled={!requestMessage.trim()}
                  onClick={() => {
                    requestListing(detailItem.id, requestMessage);
                    setRequestMessage('');
                    setDetailItem(null);
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#27845A] hover:bg-[#174D38] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
                >
                  Send Request
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
