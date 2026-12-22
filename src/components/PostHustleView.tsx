import { useRef, useState } from 'react';
import { Camera, CheckCircle2, ImagePlus, X } from 'lucide-react';
import {
  ZAMBIA_PROVINCES,
  formatCityProvince,
  getCitiesByProvince,
} from '../data/zambiaLocations';
import {
  HUSTLE_CATEGORIES,
  PRICE_UNITS,
  type AuthUser,
  type HustleCategory,
  type HustlePost,
  type PriceUnit,
  type UserProfile,
} from '../types';
import { sanitizeWhatsAppNumber } from '../utils/storage';

interface PostHustleViewProps {
  authUser: AuthUser;
  profile: UserProfile;
  initialProvince?: string;
  initialCity?: string;
  onAddPost: (post: HustlePost) => Promise<void>;
  onCancel: () => void;
}

function resizeImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 680;
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not process image'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.7));
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export function PostHustleView({
  authUser,
  profile,
  initialProvince,
  initialCity,
  onAddPost,
  onCancel,
}: PostHustleViewProps) {
  const defaultProvince = initialProvince || '';
  const defaultCity =
    defaultProvince && initialCity ? initialCity : '';

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<HustleCategory>('Selling');
  const [price, setPrice] = useState('');
  const [priceUnit, setPriceUnit] = useState<PriceUnit>('fixed');
  const [province, setProvince] = useState(defaultProvince);
  const [city, setCity] = useState(defaultCity);
  const [area, setArea] = useState('');
  const [whatsapp, setWhatsapp] = useState(authUser.phone || profile.whatsapp || '');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const provinceCities = province ? getCitiesByProvince(province) : [];

  const handleProvinceChange = (nextProvince: string) => {
    setProvince(nextProvince);
    setCity('');
    setError('');
  };

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please choose a JPG, PNG, or WebP photo.');
      return;
    }
    setUploading(true);
    setError('');
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setImageUrl(dataUrl);
    } catch {
      setError('Could not load that photo. Please try another image.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedArea = area.trim();
    const numericPrice = Number(price.replace(/,/g, '').trim());

    if (trimmedTitle.length < 3) {
      setError('Enter a clear title (at least 3 characters).');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError('Enter a valid price in Kwacha (greater than 0).');
      return;
    }
    if (!province) {
      setError('Please select a Province first.');
      return;
    }
    if (!city) {
      setError(`Please select a City/Town in ${province} Province.`);
      return;
    }
    if (imageUrl && imageUrl.length > 340000) {
      setError('Selected photo is too large. Please choose a smaller image.');
      return;
    }

    const formattedLocation = formatCityProvince(city, province);

    const newPost: HustlePost = {
      id: `post-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: trimmedTitle,
      category,
      price: Math.round(numericPrice),
      priceUnit,
      province,
      city,
      area: trimmedArea || undefined,
      location: formattedLocation,
      description:
        description.trim() ||
        `Posted on Hustle Board Zambia in ${formattedLocation}${
          trimmedArea ? ` (${trimmedArea})` : ''
        }. Send a WhatsApp message to chat directly.`,
      highlights: [
        `Category: ${category}`,
        `Location: ${formattedLocation}${trimmedArea ? ` · ${trimmedArea}` : ''}`,
        'Contact directly on WhatsApp',
      ],
      posterName: authUser.name,
      whatsapp: whatsapp.trim() || authUser.phone,
      ownerId: authUser.uid,
      ownerPhone: authUser.phoneNormalized || sanitizeWhatsAppNumber(authUser.phone),
      postedAt: 'Just now',
      imageUrl,
      createdAtMs: Date.now(),
      userCreated: true,
      fromFirestore: true,
    };

    setError('');
    setSubmitting(true);
    try {
      await onAddPost(newPost);
    } catch {
      setError('Could not publish your post right now. Please confirm your email is verified and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-2xl mx-auto px-4 sm:px-6 pt-5 pb-28 lg:pb-16">
      <div className="mb-6">
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#141A16] tracking-tight">
          Post a Hustle
        </h1>
        <p className="mt-1 text-sm text-[#526057]">
          Reach buyers, workers, and clients in your town across Zambia.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl p-5 sm:p-6 shadow-[0_1px_4px_rgba(20,26,22,0.06)] space-y-5"
        noValidate
      >
        {error && (
          <div
            role="alert"
            className="px-4 py-3 rounded-xl bg-[#FEF3F2] text-[#B42318] text-sm font-medium"
          >
            {error}
          </div>
        )}

        {/* Title */}
        <div>
          <label
            htmlFor="hustle-title"
            className="block text-sm font-semibold text-[#141A16] mb-1.5"
          >
            Title <span className="text-[#C84B06]">*</span>
          </label>
          <input
            id="hustle-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={80}
            placeholder="e.g. Shopkeeper Wanted, iPhone 12, Plumber"
            className="w-full min-h-[48px] px-4 rounded-xl bg-[#F6F7F5] border border-[#DFE4DF] text-[15px] text-[#141A16] placeholder:text-[#7A887E] focus:outline-none focus:bg-white focus:border-[#0D6B3F] focus:ring-2 focus:ring-[#0D6B3F]/15 transition-all"
          />
        </div>

        {/* Category selector */}
        <div>
          <span className="block text-sm font-semibold text-[#141A16] mb-2">
            Category <span className="text-[#C84B06]">*</span>
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {HUSTLE_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategory(cat);
                    if (cat === 'Jobs' && priceUnit === 'fixed') {
                      setPriceUnit('/month');
                    }
                  }}
                  aria-pressed={active}
                  className={`min-h-[44px] px-3 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#0D6B3F] text-white shadow-sm'
                      : 'bg-[#F3F5F2] text-[#3A463E] hover:bg-[#E7ECE6]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Price + Unit */}
        <div className="grid grid-cols-1 sm:grid-cols-[1.2fr_1fr] gap-4">
          <div>
            <label
              htmlFor="hustle-price"
              className="block text-sm font-semibold text-[#141A16] mb-1.5"
            >
              Price in Kwacha (K) <span className="text-[#C84B06]">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 font-display font-bold text-[#0D6B3F] select-none">
                K
              </span>
              <input
                id="hustle-price"
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="1500"
                className="w-full min-h-[48px] pl-9 pr-4 rounded-xl bg-[#F6F7F5] border border-[#DFE4DF] text-[15px] tabular-nums text-[#141A16] placeholder:text-[#7A887E] focus:outline-none focus:bg-white focus:border-[#0D6B3F] focus:ring-2 focus:ring-[#0D6B3F]/15 transition-all"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="hustle-unit"
              className="block text-sm font-semibold text-[#141A16] mb-1.5"
            >
              Rate
            </label>
            <select
              id="hustle-unit"
              value={priceUnit}
              onChange={(e) => setPriceUnit(e.target.value as PriceUnit)}
              className="w-full min-h-[48px] px-4 rounded-xl bg-[#F6F7F5] border border-[#DFE4DF] text-[15px] text-[#141A16] focus:outline-none focus:bg-white focus:border-[#0D6B3F] focus:ring-2 focus:ring-[#0D6B3F]/15 transition-all"
            >
              {PRICE_UNITS.map((u) => (
                <option key={u.value} value={u.value}>
                  {u.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Province -> City/Town cascading selectors */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="hustle-province"
              className="block text-sm font-semibold text-[#141A16] mb-1.5"
            >
              1. Province <span className="text-[#C84B06]">*</span>
            </label>
            <select
              id="hustle-province"
              value={province}
              onChange={(e) => handleProvinceChange(e.target.value)}
              required
              className="w-full min-h-[48px] px-4 rounded-xl bg-[#F6F7F5] border border-[#DFE4DF] text-[15px] text-[#141A16] focus:outline-none focus:bg-white focus:border-[#0D6B3F] focus:ring-2 focus:ring-[#0D6B3F]/15 transition-all"
            >
              <option value="">Select Province</option>
              {ZAMBIA_PROVINCES.map((p) => (
                <option key={p.name} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="hustle-city"
              className="block text-sm font-semibold text-[#141A16] mb-1.5"
            >
              2. City / Town <span className="text-[#C84B06]">*</span>
            </label>
            <select
              id="hustle-city"
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                setError('');
              }}
              disabled={!province}
              required
              className="w-full min-h-[48px] px-4 rounded-xl bg-[#F6F7F5] border border-[#DFE4DF] text-[15px] text-[#141A16] disabled:opacity-55 disabled:cursor-not-allowed focus:outline-none focus:bg-white focus:border-[#0D6B3F] focus:ring-2 focus:ring-[#0D6B3F]/15 transition-all"
            >
              <option value="">
                {province ? 'Select City / Town' : 'Choose Province first'}
              </option>
              {provinceCities.map((townName) => (
                <option key={`${province}-${townName}`} value={townName}>
                  {townName}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Optional Area/Compound */}
        <div>
          <label
            htmlFor="hustle-area"
            className="block text-sm font-semibold text-[#141A16] mb-1.5"
          >
            Neighborhood / Area{' '}
            <span className="text-[#64736A] font-normal">(optional)</span>
          </label>
          <input
            id="hustle-area"
            type="text"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            maxLength={40}
            placeholder="e.g. CBD, Woodlands, Town Centre, UNZA"
            className="w-full min-h-[48px] px-4 rounded-xl bg-[#F6F7F5] border border-[#DFE4DF] text-[15px] text-[#141A16] placeholder:text-[#7A887E] focus:outline-none focus:bg-white focus:border-[#0D6B3F] focus:ring-2 focus:ring-[#0D6B3F]/15 transition-all"
          />
          {province && city && (
            <p className="mt-1.5 text-xs text-[#0D6B3F] font-medium">
              Shown on post as: {formatCityProvince(city, province)}
              {area.trim() ? ` · ${area.trim()}` : ''}
            </p>
          )}
        </div>

        {/* WhatsApp */}
        <div>
          <label
            htmlFor="hustle-whatsapp"
            className="block text-sm font-semibold text-[#141A16] mb-1.5"
          >
            WhatsApp Number
          </label>
          <input
            id="hustle-whatsapp"
            type="tel"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="+260 97 123 4567"
            className="w-full min-h-[48px] px-4 rounded-xl bg-[#F6F7F5] border border-[#DFE4DF] text-[15px] tabular-nums text-[#141A16] placeholder:text-[#7A887E] focus:outline-none focus:bg-white focus:border-[#0D6B3F] focus:ring-2 focus:ring-[#0D6B3F]/15 transition-all"
          />
        </div>

        {/* Description */}
        <div>
          <label
            htmlFor="hustle-description"
            className="block text-sm font-semibold text-[#141A16] mb-1.5"
          >
            Description
          </label>
          <textarea
            id="hustle-description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={500}
            placeholder="Share condition, working hours, or any important details..."
            className="w-full px-4 py-3 rounded-xl bg-[#F6F7F5] border border-[#DFE4DF] text-[15px] text-[#141A16] placeholder:text-[#7A887E] focus:outline-none focus:bg-white focus:border-[#0D6B3F] focus:ring-2 focus:ring-[#0D6B3F]/15 transition-all resize-none"
          />
        </div>

        {/* Photo upload */}
        <div>
          <span className="block text-sm font-semibold text-[#141A16] mb-2">
            Photo <span className="text-[#64736A] font-normal">(optional)</span>
          </span>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoSelect}
            className="hidden"
          />

          {imageUrl ? (
            <div className="relative rounded-xl overflow-hidden bg-[#EAECE8] aspect-[4/3] max-w-sm">
              <img
                src={imageUrl}
                alt="Preview of your hustle photo"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => {
                  setImageUrl(undefined);
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
                aria-label="Remove photo"
                className="absolute top-2.5 right-2.5 w-9 h-9 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="w-full min-h-[76px] rounded-xl border border-dashed border-[#BFC9C1] bg-[#F6F7F5] hover:bg-[#EFF2EE] flex items-center justify-center gap-2.5 text-sm font-medium text-[#3A463E] transition-colors cursor-pointer"
            >
              {uploading ? (
                <span>Preparing photo...</span>
              ) : (
                <>
                  <Camera className="w-5 h-5 text-[#0D6B3F]" />
                  <span>Add a photo from your device</span>
                  <ImagePlus className="w-4 h-4 text-[#C84B06] hidden sm:inline" />
                </>
              )}
            </button>
          )}
        </div>

        {/* Submit / Cancel */}
        <div className="pt-2 flex flex-col-reverse sm:flex-row gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[48px] px-5 rounded-xl bg-[#F3F5F2] hover:bg-[#E7ECE6] text-[#141A16] font-semibold text-sm transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting || uploading}
            className="flex-1 min-h-[48px] px-6 rounded-xl bg-[#C84B06] hover:bg-[#AD4005] disabled:opacity-60 active:scale-[0.99] text-white font-semibold text-[15px] inline-flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
          >
            <CheckCircle2 className="w-5 h-5" />
            <span>{submitting ? 'Posting…' : 'Post to Hustle Board'}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
