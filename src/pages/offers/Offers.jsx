import { useEffect, useState } from 'react';
import { BACKEND_ORIGIN, offerService } from '../../services/offerService';

const OFFER_CATEGORIES = [
  { slug: 'gaming', label: 'Gaming' },
  { slug: 'pre-owned', label: 'Pre-Owned' },
  { slug: 'business', label: 'Business' },
];

export default function Offers() {
  const [selectedCategory, setSelectedCategory] = useState('gaming');
  const [pdfs, setPdfs] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadPdfs = async () => {
    try {
      const res = await offerService.getOfferPdfs();
      if (res?.success && Array.isArray(res.data)) {
        setPdfs(res.data);
      }
    } catch {
      // ignore initial load error
    }
  };

  useEffect(() => {
    let active = true;
    offerService.getOfferPdfs()
      .then((res) => {
        if (active && res?.success && Array.isArray(res.data)) {
          setPdfs(res.data);
        }
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  const handlePdfUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setMessage('');
    setError('');
    try {
      const res = await offerService.uploadOfferPdf(selectedCategory, file);
      if (res?.success) {
        setMessage(res.message || 'Offer PDF uploaded successfully.');
        await loadPdfs();
      } else {
        setError(res?.message || 'Failed to upload PDF.');
      }
    } catch {
      setError('Failed to upload PDF. Make sure backend is running.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async (slug) => {
    setMessage('');
    setError('');
    try {
      const res = await offerService.deleteOfferPdf(slug);
      if (res?.success) {
        setMessage('Offer PDF removed.');
        await loadPdfs();
      } else {
        setError(res?.message || 'Failed to remove PDF.');
      }
    } catch {
      setError('Failed to remove PDF.');
    }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Category Offer PDFs</h1>
        <p className="text-sm text-gray-500 mt-1">
          Select a category (Gaming, Pre-Owned, or Business) and upload its Offer PDF.
        </p>
      </div>

      {/* Category Select + PDF Upload Box */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm space-y-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Select Category
          </label>
          <div className="grid grid-cols-3 gap-3">
            {OFFER_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.slug;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setSelectedCategory(cat.slug)}
                  className={`py-2.5 px-4 rounded-lg text-sm font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-red-600 text-white border-red-600'
                      : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Upload Offer PDF
          </label>
          <label
            className={`inline-flex items-center gap-2 bg-gray-900 hover:bg-red-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
              uploading ? 'opacity-50 pointer-events-none' : ''
            }`}
          >
            <span>{uploading ? 'Uploading...' : `Upload PDF for ${OFFER_CATEGORIES.find((c) => c.slug === selectedCategory)?.label}`}</span>
            <input
              type="file"
              accept="application/pdf,.pdf"
              className="hidden"
              onChange={handlePdfUpload}
              disabled={uploading}
            />
          </label>
        </div>

        {message && (
          <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-sm font-medium text-emerald-700">
            {message}
          </div>
        )}
        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-2.5 text-sm font-medium text-red-700">
            {error}
          </div>
        )}
      </div>

      {/* Uploaded PDFs List */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
        <h2 className="text-base font-bold text-gray-800 mb-4">Uploaded Offer PDFs</h2>
        <div className="divide-y divide-gray-100">
          {OFFER_CATEGORIES.map((cat) => {
            const doc = pdfs.find((p) => p.categorySlug === cat.slug);
            const fullUrl = doc?.pdfUrl
              ? doc.pdfUrl.startsWith('http')
                ? doc.pdfUrl
                : `${BACKEND_ORIGIN}${doc.pdfUrl}`
              : '';
            return (
              <div key={cat.slug} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-bold text-gray-800">{cat.label}</div>
                  <div className="text-xs text-gray-500">
                    {doc ? (doc.fileName || 'Offer PDF uploaded') : 'No PDF uploaded yet'}
                  </div>
                </div>
                {doc && (
                  <div className="flex items-center gap-2">
                    <a
                      href={fullUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100"
                    >
                      View PDF
                    </a>
                    <button
                      type="button"
                      onClick={() => handleDelete(cat.slug)}
                      className="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-semibold hover:bg-red-100 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
