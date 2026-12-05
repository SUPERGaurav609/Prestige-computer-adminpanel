import { useState } from 'react';
import { offerService } from '../../services/offerService';

export default function Offers() {
  const [uploading, setUploading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleDownload = async () => {
    setDownloading(true);
    setError('');
    try {
      await offerService.downloadTemplate();
    } catch {
      setError('Failed to download template. Make sure backend is running.');
    } finally {
      setDownloading(false);
    }
  };

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    setResult(null);
    setError('');
    try {
      const res = await offerService.uploadExcel(file);
      if (res.success) {
        setResult(res);
      } else {
        setError(res.message || 'Upload failed');
      }
    } catch {
      setError('Upload failed. Make sure backend is running.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleExpire = async () => {
    setError('');
    setResult(null);
    try {
      const res = await offerService.expireOffers();
      setResult({ message: res.message, errors: [] });
    } catch {
      setError('Failed to trigger expiry check.');
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-2">Weekly Offers Management</h1>
      <p className="text-gray-500 mb-8 text-sm">
        Download the Excel template → Fill offer name, offer price & validity date → Upload back to apply offers automatically.
        Offers auto-expire when validity date passes.
      </p>

      <div className="space-y-4">
        {/* Step 1 */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <span className="bg-blue-100 text-blue-700 font-bold text-sm px-3 py-1 rounded-full">Step 1</span>
            <h2 className="font-semibold text-gray-700">Download Product Excel</h2>
          </div>
          <p className="text-gray-500 text-sm mb-4">
            Downloads all active products with their current prices. Fill in <strong>Offer Name</strong>, <strong>Offer Price</strong>, and <strong>Offer Valid Till</strong> columns.
          </p>
          <button
            onClick={handleDownload}
            disabled={downloading}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
          >
            {downloading ? (
              <><span className="animate-spin">⏳</span> Downloading...</>
            ) : (
              <><span>📥</span> Download Excel Template</>
            )}
          </button>
        </div>

        {/* Step 2 */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <span className="bg-green-100 text-green-700 font-bold text-sm px-3 py-1 rounded-full">Step 2</span>
            <h2 className="font-semibold text-gray-700">Upload Updated Excel</h2>
          </div>
          <p className="text-gray-500 text-sm mb-4">
            Upload the filled Excel file. Offers will be applied instantly to matching products.
          </p>
          <label className={`inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${uploading ? 'opacity-50 pointer-events-none' : ''}`}>
            {uploading ? (
              <><span className="animate-spin">⏳</span> Uploading...</>
            ) : (
              <><span>📤</span> Upload Excel File</>
            )}
            <input type="file" accept=".xlsx,.xls" className="hidden" onChange={handleUpload} disabled={uploading} />
          </label>
        </div>

        {/* Manual expire trigger */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <span className="bg-orange-100 text-orange-700 font-bold text-sm px-3 py-1 rounded-full">Manual</span>
            <h2 className="font-semibold text-gray-700">Force Expire Check</h2>
          </div>
          <p className="text-gray-500 text-sm mb-4">
            Manually trigger expiry check. Expired offers will revert to sell price immediately. (Auto runs every hour)
          </p>
          <button
            onClick={handleExpire}
            className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
          >
            <span>⏰</span> Run Expiry Check Now
          </button>
        </div>
      </div>

      {/* Result */}
      {result && (
        <div className="mt-6 bg-green-50 border border-green-200 rounded-xl p-4">
          <p className="text-green-700 font-medium">✅ {result.message}</p>
          {result.errors?.length > 0 && (
            <ul className="mt-2 text-sm text-red-600 list-disc list-inside">
              {result.errors.map((e, i) => <li key={i}>{e}</li>)}
            </ul>
          )}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mt-6 bg-red-50 border border-red-200 rounded-xl p-4">
          <p className="text-red-600 font-medium">❌ {error}</p>
        </div>
      )}

      {/* Info box */}
      <div className="mt-6 bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm text-gray-500">
        <p className="font-medium text-gray-600 mb-1">📋 Excel Format Guide:</p>
        <ul className="list-disc list-inside space-y-1">
          <li><strong>Product Code (SKU)</strong> — Do not change this</li>
          <li><strong>Offer Name</strong> — e.g. "Eid Sale", "Weekend Deal"</li>
          <li><strong>Offer Price (QAR)</strong> — The discounted price</li>
          <li><strong>Offer Valid Till (YYYY-MM-DD)</strong> — e.g. 2025-12-31</li>
          <li>Leave Offer columns empty to skip that product</li>
        </ul>
      </div>
    </div>
  );
}
