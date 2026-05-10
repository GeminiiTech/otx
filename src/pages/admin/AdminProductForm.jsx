import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Upload, X, Loader2 } from 'lucide-react';
import {
  getProduct,
  addProduct,
  updateProduct,
  handleImageUpload,
  deleteImageByUrl,
  slugify,
} from '../../backend/AdminLogic';

const EMPTY = {
  name: '',
  slug: '',
  description: '',
  price: '',
  category: '',
  sizes: '',
  stock_count: '',
  images: [],
  is_active: true,
};

export default function AdminProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY);
  const [slugTouched, setSlugTouched] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isEdit) return;
    let cancelled = false;
    (async () => {
      const p = await getProduct(id);
      if (cancelled) return;
      if (!p) {
        setError('Failed to load product.');
      } else {
        setForm({
          name: p.name ?? '',
          slug: p.slug ?? '',
          description: p.description ?? '',
          price: p.price ?? '',
          category: p.category ?? '',
          sizes: (p.sizes ?? []).join(', '),
          stock_count: p.stock_count ?? 0,
          images: p.images ?? [],
          is_active: p.is_active ?? true,
        });
        setSlugTouched(true);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [id, isEdit]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const onNameChange = (value) => {
    setForm((f) => ({
      ...f,
      name: value,
      slug: slugTouched ? f.slug : slugify(value),
    }));
  };

  const onFilesSelected = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    const results = await handleImageUpload(files);
    setUploading(false);
    e.target.value = '';
    if (!results) return;
    setForm((f) => ({
      ...f,
      images: [...f.images, ...results.map((r) => r.secureUrl)],
    }));
  };

  const removeImage = (url) => {
    setForm((f) => ({ ...f, images: f.images.filter((u) => u !== url) }));
    deleteImageByUrl(url);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const sizes = form.sizes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const productData = {
      ...(isEdit ? { id } : {}),
      name: form.name.trim(),
      slug: form.slug.trim() || slugify(form.name),
      description: form.description.trim() || null,
      price: Number(form.price),
      category: form.category.trim() || null,
      sizes,
      stock_count: Number(form.stock_count) || 0,
      images: form.images,
      is_active: form.is_active,
    };

    if (!productData.name || !productData.slug || !Number.isFinite(productData.price)) {
      setError('Name, slug, and price are required.');
      setSaving(false);
      return;
    }

    const result = isEdit
      ? await updateProduct(productData, [], productData.images)
      : await addProduct(productData);

    setSaving(false);

    if (result) {
      navigate('/admin', { replace: true });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-bg flex items-center justify-center text-sm text-gray-500">
        Loading…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-bg">
      <header className="bg-white border-b border-gray-100">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex items-center justify-between">
          <Link to="/admin" className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-brand-ink">
            <ArrowLeft className="h-4 w-4" /> Back to products
          </Link>
          <h1 className="text-sm font-bold uppercase tracking-wider">
            {isEdit ? 'Edit product' : 'New product'}
          </h1>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <form onSubmit={handleSubmit} className="space-y-6 bg-white border border-gray-100 p-6 sm:p-8">
          {error && (
            <div className="border border-brand-accent bg-brand-accent-soft text-brand-accent text-sm px-4 py-3">
              {error}
            </div>
          )}

          <Field label="Name">
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => onNameChange(e.target.value)}
              className="input-line"
              placeholder="Essential Heavyweight Tee"
            />
          </Field>

          <Field label="Slug" hint="URL identifier — auto-filled from name">
            <input
              type="text"
              required
              value={form.slug}
              onChange={(e) => {
                setSlugTouched(true);
                set('slug', e.target.value);
              }}
              className="input-line font-mono text-xs"
              placeholder="essential-heavyweight-tee"
            />
          </Field>

          <Field label="Description">
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              className="input-line resize-y"
            />
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Field label="Price (₦)">
              <input
                type="number"
                required
                min="0"
                step="1"
                value={form.price}
                onChange={(e) => set('price', e.target.value)}
                className="input-line"
              />
            </Field>

            <Field label="Stock count">
              <input
                type="number"
                min="0"
                step="1"
                value={form.stock_count}
                onChange={(e) => set('stock_count', e.target.value)}
                className="input-line"
              />
            </Field>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Field label="Category">
              <input
                type="text"
                value={form.category}
                onChange={(e) => set('category', e.target.value)}
                className="input-line"
                placeholder="T-Shirts"
              />
            </Field>

            <Field label="Sizes" hint="Comma-separated, e.g. S, M, L, XL">
              <input
                type="text"
                value={form.sizes}
                onChange={(e) => set('sizes', e.target.value)}
                className="input-line"
                placeholder="S, M, L, XL"
              />
            </Field>
          </div>

          <Field label="Images" hint="First image is used as the primary thumbnail">
            <div className="space-y-3">
              {form.images.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {form.images.map((url) => (
                    <div key={url} className="relative aspect-square bg-gray-50 overflow-hidden group">
                      <img src={url} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeImage(url)}
                        className="absolute top-1 right-1 p-1 bg-white/90 hover:bg-white text-brand-ink shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                        aria-label="Remove image"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <label className="flex items-center justify-center gap-2 border border-dashed border-gray-300 px-4 py-4 cursor-pointer hover:border-brand-ink transition-colors text-sm text-gray-600">
                {uploading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Uploading…
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4" /> Upload image(s)
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={onFilesSelected}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
            </div>
          </Field>

          <Field label="Visibility">
            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => set('is_active', e.target.checked)}
                className="w-4 h-4 accent-brand-accent"
              />
              Show on storefront
            </label>
          </Field>

          <div className="flex items-center gap-3 pt-2">
            <button type="submit" disabled={saving || uploading} className="btn-primary">
              {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create product'}
            </button>
            <Link to="/admin" className="btn-ghost">Cancel</Link>
          </div>
        </form>
      </main>
    </div>
  );
}

function Field({ label, hint, children }) {
  return (
    <div>
      <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-xs text-gray-400">{hint}</p>}
    </div>
  );
}
