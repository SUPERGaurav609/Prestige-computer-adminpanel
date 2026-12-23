import { useState, useEffect, useMemo } from 'react'
import { flyerService, getFullFlyerImageUrl } from '../../services/flyerService'

const CATEGORY_OPTIONS = [
  { label: 'Gaming Division', value: 'Gaming Division', slug: 'gaming', accent: '#C51630' },
  { label: 'Business & Enterprise', value: 'Business & Enterprise', slug: 'business', accent: '#C51630' },
  { label: 'Genuine Pre-Owned', value: 'Genuine Pre-Owned', slug: 'pre-owned', accent: '#C51630' },
]

const COLOR_PRESETS = ['#C51630', '#101318', '#64748B']

const getDefaultExpiryDate = (days = 7) => {
  const dateParts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Qatar',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const values = Object.fromEntries(dateParts.map(({ type, value }) => [type, value]))
  const qatarDate = new Date(`${values.year}-${values.month}-${values.day}T00:00:00Z`)
  qatarDate.setUTCDate(qatarDate.getUTCDate() + days)
  return qatarDate.toISOString().slice(0, 10)
}

const getQatarDateInput = (value) => {
  if (!value) return ''
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Qatar',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date(value))
  const values = Object.fromEntries(parts.map(({ type, value: part }) => [type, part]))
  return `${values.year}-${values.month}-${values.day}`
}

const isFlyerExpired = (f) => {
  if (!f.validUntil) return true
  return new Date(f.validUntil) < new Date()
}

export default function Flyers({ globalSearch = '' }) {
  const [flyers, setFlyers] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingFlyer, setEditingFlyer] = useState(null)
  const [deleteConfirmId, setDeleteConfirmId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState(null)

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    titleAr: '',
    subtitle: '',
    subtitleAr: '',
    issueNumber: 'Issue 01',
    category: 'Gaming Division',
    categoryAr: '',
    categorySlug: 'gaming',
    accentColor: '#dc1414',
    bgBorder: '#fca5a5',
    coverImage: '/banner/product.png',
    coverImageAr: '',
    link: '/products?category=gaming',
    productSkus: '',
    whatsappMessage: 'Hi Prestige Computers, I want information about this campaign.',
    isActive: true,
    isBanner: false,
    sortOrder: 0,
    validFrom: '',
    validUntil: getDefaultExpiryDate(7),
  })
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState('')

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3500)
  }

  useEffect(() => {
    let active = true
    flyerService
      .getFlyers()
      .then((data) => {
        if (active) setFlyers(data)
      })
      .catch((err) => {
        if (active) showToast(err.message || 'Failed to load flyers', 'error')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const filteredFlyers = useMemo(() => {
    const query = (search || globalSearch).toLowerCase().trim()
    return flyers.filter((f) => {
      const expired = isFlyerExpired(f)
      const matchCat =
        selectedCategory === 'All' ||
        (selectedCategory === 'banner' && f.isBanner) ||
        (selectedCategory === 'expired' && !f.isBanner && expired) ||
        (selectedCategory === 'active' && f.isActive && (f.isBanner || !expired)) ||
        (f.categorySlug || '').toLowerCase() === selectedCategory.toLowerCase() ||
        (f.category || '').toLowerCase() === selectedCategory.toLowerCase()

      const matchSearch =
        !query ||
        (f.title || '').toLowerCase().includes(query) ||
        (f.issueNumber || '').toLowerCase().includes(query) ||
        (f.category || '').toLowerCase().includes(query)

      return matchCat && matchSearch
    })
  }, [flyers, selectedCategory, search, globalSearch])

  const openCreateModal = (bannerMode = false) => {
    const isBanner = bannerMode === true
    setEditingFlyer(null)
    setFormData({
      title: '',
      titleAr: '',
      subtitle: '',
      subtitleAr: '',
      issueNumber: isBanner ? 'Banner' : `Issue 0${flyers.length + 1}`,
      category: isBanner ? 'Banner' : 'Gaming Division',
      categoryAr: isBanner ? '' : 'قسم الألعاب الاحترافية',
      categorySlug: isBanner ? 'banner' : 'gaming',
      accentColor: '#dc1414',
      bgBorder: '#fca5a5',
      coverImage: isBanner ? '' : '/banner/product.png',
      coverImageAr: '',
      link: '/products',
      productSkus: '',
      whatsappMessage: 'Hi Prestige Computers, I want information about this campaign.',
      isActive: true,
      isBanner,
      sortOrder: flyers.length + 1,
      validFrom: '',
      validUntil: isBanner ? '' : getDefaultExpiryDate(7),
    })
    setImageFile(null)
    setImagePreview(isBanner ? '' : '/banner/product.png')
    setModalOpen(true)
  }

  const openEditModal = (flyer) => {
    setEditingFlyer(flyer)
    setFormData({
      title: flyer.title || '',
      titleAr: flyer.titleAr || '',
      subtitle: flyer.subtitle || '',
      subtitleAr: flyer.subtitleAr || '',
      issueNumber: flyer.issueNumber || 'Issue 01',
      category: flyer.category || 'Gaming Division',
      categoryAr: flyer.categoryAr || '',
      categorySlug: flyer.categorySlug || 'gaming',
      accentColor: flyer.accentColor || '#dc1414',
      bgBorder: flyer.bgBorder || '#fca5a5',
      coverImage: flyer.coverImage || '/banner/product.png',
      coverImageAr: flyer.coverImageAr || '',
      link: flyer.link || '/products?category=gaming',
      productSkus: Array.isArray(flyer.productSkus) ? flyer.productSkus.join(', ') : flyer.productSkus || '',
      whatsappMessage: flyer.whatsappMessage || 'Hi Prestige Computers, I want information about this campaign.',
      isActive: flyer.isActive !== false,
      isBanner: Boolean(flyer.isBanner),
      sortOrder: flyer.sortOrder ?? 0,
      validFrom: getQatarDateInput(flyer.validFrom),
      validUntil: getQatarDateInput(flyer.validUntil),
    })
    setImageFile(null)
    setImagePreview(getFullFlyerImageUrl(flyer.coverImage))
    setModalOpen(true)
  }

  const handleCategorySelect = (e) => {
    const val = e.target.value
    const found = CATEGORY_OPTIONS.find((c) => c.value === val)
    setFormData((prev) => ({
      ...prev,
      category: val,
      categorySlug: found?.slug || 'gaming',
      accentColor: found?.accent || prev.accentColor,
      link: `/products?category=${found?.slug || 'gaming'}`,
    }))
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      setImagePreview(URL.createObjectURL(file))
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (formData.isBanner) {
      if (!imageFile && !formData.coverImage) {
        showToast('Please select a banner image to upload', 'error')
        return
      }
    } else if (!formData.title.trim()) {
      showToast('Title is required', 'error')
      return
    }

    try {
      setSaving(true)
      let payload
      if (imageFile) {
        payload = new FormData()
        Object.entries(formData).forEach(([k, v]) => {
          payload.append(k, v)
        })
        payload.append('coverImage', imageFile)
      } else {
        payload = formData
      }

      if (editingFlyer) {
        const updated = await flyerService.updateFlyer(editingFlyer._id, payload)
        setFlyers((prev) =>
          prev.map((f) => (f._id === editingFlyer._id ? updated : f))
        )
        showToast('Flyer updated successfully')
      } else {
        const created = await flyerService.createFlyer(payload)
        setFlyers((prev) => [created, ...prev])
        showToast('Flyer created successfully')
      }
      setModalOpen(false)
    } catch (err) {
      showToast(err.message || 'Operation failed', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleToggleStatus = async (id) => {
    try {
      const updated = await flyerService.toggleStatus(id)
      setFlyers((prev) =>
        prev.map((f) => (f._id === id ? { ...f, isActive: updated.isActive } : f))
      )
      showToast(`Flyer is now ${updated.isActive ? 'Active' : 'Hidden'}`)
    } catch (err) {
      showToast(err.message || 'Failed to toggle status', 'error')
    }
  }

  const handleDelete = async (id) => {
    try {
      await flyerService.deleteFlyer(id)
      setFlyers((prev) => prev.filter((f) => f._id !== id))
      setDeleteConfirmId(null)
      showToast('Flyer deleted successfully')
    } catch (err) {
      showToast(err.message || 'Failed to delete flyer', 'error')
    }
  }

  const handleRenew = async (id, days = 7) => {
    try {
      const updated = await flyerService.renewFlyer(id, days)
      setFlyers((prev) =>
        prev.map((f) => (f._id === id ? { ...f, ...updated } : f))
      )
      showToast(`Flyer renewed successfully for ${days} days!`)
    } catch (err) {
      showToast(err.message || 'Failed to renew flyer', 'error')
    }
  }

  const stats = {
    total: flyers.length,
    active: flyers.filter((f) => f.isActive && (f.isBanner || !isFlyerExpired(f))).length,
    banners: flyers.filter((f) => f.isBanner).length,
    expired: flyers.filter((f) => !f.isBanner && isFlyerExpired(f)).length,
    gaming: flyers.filter((f) => f.categorySlug === 'gaming').length,
    business: flyers.filter((f) => f.categorySlug === 'business').length,
    preowned: flyers.filter((f) => f.categorySlug === 'pre-owned').length,
  }

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-lg border text-sm font-semibold flex items-center gap-2 transition-all ${
            toast.type === 'error'
              ? 'bg-red-50 border-red-300 text-red-700'
              : 'bg-emerald-50 border-emerald-300 text-emerald-800'
          }`}
        >
          <span>{toast.type === 'error' ? '⚠️' : '✓'}</span>
          <span>{toast.message}</span>
        </div>
      )}

      {/* Page Header (Crisp Light Theme Typography) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#111827] tracking-tight flex items-center gap-2.5">
            <span className="w-2.5 h-6 rounded-full bg-[#dc1414]" />
            <span>Campaign Management</span>
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#4b5563] font-medium">
            Publish bilingual campaigns with Qatar-time schedules and live catalog products
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => openCreateModal(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#111827] hover:bg-[#1f2937] active:scale-95 text-white font-bold text-xs sm:text-sm shadow-sm transition-all cursor-pointer"
          >
            <span className="text-base leading-none">+</span>
            <span>Upload Home Banner</span>
          </button>
          <button
            type="button"
            onClick={() => openCreateModal(false)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#dc1414] hover:bg-[#b91010] active:scale-95 text-white font-bold text-xs sm:text-sm shadow-sm transition-all cursor-pointer"
          >
            <span className="text-base leading-none">+</span>
            <span>Publish New Flier</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-[#e5e7eb] rounded-xl p-4 shadow-xs">
          <p className="text-xs text-[#6b7280] font-semibold">Total Fliers</p>
          <p className="mt-1.5 text-2xl font-black text-[#111827]">{stats.total}</p>
        </div>
        <div className="bg-white border border-[#e5e7eb] rounded-xl p-4 shadow-xs">
          <p className="text-xs text-emerald-600 font-semibold">Active & Valid</p>
          <p className="mt-1.5 text-2xl font-black text-emerald-600">{stats.active}</p>
        </div>
        <div className={`border rounded-xl p-4 shadow-xs transition-colors ${
          stats.expired > 0 ? 'bg-red-50/60 border-red-200' : 'bg-white border-[#e5e7eb]'
        }`}>
          <p className={`text-xs font-semibold ${stats.expired > 0 ? 'text-red-700' : 'text-[#6b7280]'}`}>
            Expired Fliers
          </p>
          <p className={`mt-1.5 text-2xl font-black ${stats.expired > 0 ? 'text-red-600' : 'text-[#111827]'}`}>
            {stats.expired}
          </p>
        </div>
        <div className="bg-white border border-[#e5e7eb] rounded-xl p-4 shadow-xs">
          <p className="text-xs text-[#2563eb] font-semibold">Gaming & Business</p>
          <p className="mt-1.5 text-2xl font-black text-[#2563eb]">{stats.gaming + stats.business + stats.preowned}</p>
        </div>
      </div>

      {/* Controls Bar: Search & Category Filters */}
      <div className="bg-white border border-[#e5e7eb] rounded-xl p-3 sm:p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {['All', 'banner', 'active', 'expired', 'gaming', 'business', 'pre-owned'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer capitalize ${
                selectedCategory.toLowerCase() === cat.toLowerCase()
                  ? cat === 'expired'
                    ? 'bg-red-600 text-white shadow-xs'
                    : 'bg-[#dc1414] text-white shadow-xs'
                  : 'bg-[#f3f4f6] text-[#374151] hover:bg-[#e5e7eb]'
              }`}
            >
              {cat === 'All'
                ? 'All Divisions'
                : cat === 'banner'
                ? `Home Banners (${stats.banners})`
                : cat === 'active'
                ? `Active (${stats.active})`
                : cat === 'expired'
                ? `⚠️ Expired (${stats.expired})`
                : cat === 'pre-owned'
                ? 'Pre-Owned'
                : cat}
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px]">
          <input
            type="text"
            placeholder="Search fliers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#f8f9fb] border border-[#d6dae2] rounded-lg px-3 py-1.5 text-xs text-[#111827] placeholder-[#9ca3af] focus:bg-white focus:outline-none focus:border-[#dc1414]"
          />
        </div>
      </div>

      {/* Fliers Cards Grid */}
      {loading ? (
        <div className="py-16 text-center text-[#6b7280]">
          <div className="w-8 h-8 border-2 border-[#dc1414] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm font-medium">Loading campaigns...</p>
        </div>
      ) : filteredFlyers.length === 0 ? (
        <div className="bg-white border border-[#e5e7eb] rounded-xl p-12 text-center text-[#6b7280] shadow-xs">
          <p className="text-sm font-medium">No fliers match your search criteria.</p>
          <button
            type="button"
            onClick={openCreateModal}
            className="mt-3 px-4 py-1.5 rounded-lg bg-[#dc1414] text-white text-xs font-bold cursor-pointer"
          >
            Create Your First Flier
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredFlyers.map((flier) => {
            const expired = isFlyerExpired(flier)
            const scheduled = flier.validFrom && new Date(flier.validFrom) > new Date()
            return (
              <div
                key={flier._id}
                className={`bg-white border rounded-2xl p-5 flex flex-col justify-between transition-all shadow-xs ${
                  expired
                    ? 'border-red-200 bg-red-50/20 hover:border-red-300 hover:shadow-md'
                    : flier.isActive
                    ? 'border-[#e5e7eb] hover:border-[#dc1414]/40 hover:shadow-md'
                    : 'border-dashed border-gray-300 opacity-65'
                }`}
              >
                <div>
                  {/* Badge Row */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="px-2.5 py-1 rounded-full bg-soft-grey text-charcoal text-[10.5px] font-bold">
                        {flier.isBanner
                          ? (flier.isActive ? 'Permanent Banner' : 'Hidden Banner')
                          : (expired ? 'Expired' : scheduled ? 'Scheduled' : flier.isActive ? 'Active' : 'Hidden')}
                      </span>
                      {!flier.isBanner && flier.validUntil && (
                        <span className="text-[11px] font-medium text-[#64748b]">
                          Ends {getQatarDateInput(flier.validUntil)}
                        </span>
                      )}
                    </div>
                    <span className="text-[11.5px] font-bold text-[#6b7280]">
                      {flier.productSkus?.length ? `${flier.productSkus.length} SKU-linked` : 'Collection fallback'}
                    </span>
                  </div>

                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#9ca3af]">
                    {flier.category}
                  </p>

                  <h3 className="text-base sm:text-lg font-black text-[#111827] mt-1 leading-snug">
                    {flier.title}
                  </h3>
                  {flier.titleAr && (
                    <p className="text-xs text-[#4b5563] font-arabic mt-0.5" dir="rtl">
                      {flier.titleAr}
                    </p>
                  )}

                  {/* Cover Image Preview (Clean Light Container) */}
                  <div className="my-3 relative h-40 rounded-xl overflow-hidden bg-[#f8f9fb] border border-[#e5e7eb] flex items-center justify-center p-2">
                    <img
                      src={getFullFlyerImageUrl(flier.coverImage)}
                      alt={flier.title}
                      className={`max-h-full max-w-full object-contain ${expired ? 'grayscale-40 opacity-75' : ''}`}
                      onError={(e) => {
                        e.currentTarget.onerror = null
                        e.currentTarget.src = '/banner/product.png'
                      }}
                    />
                    {expired && (
                      <div className="absolute inset-0 bg-red-950/75 backdrop-blur-xs flex flex-col items-center justify-center p-3 text-center z-10">
                        <span className="px-2.5 py-0.5 rounded-full bg-red-600 text-white text-[11px] font-black uppercase tracking-wider shadow-md mb-1.5">
                          ⚠️ Offer Expired
                        </span>
                        <p className="text-[11px] text-white/90 font-medium">
                          {flier.validUntil ? `Ended on ${new Date(flier.validUntil).toLocaleDateString()}` : 'Validity ended'}
                        </p>
                        <button
                          type="button"
                          onClick={() => handleRenew(flier._id, 7)}
                          className="mt-2 px-3 py-1 rounded-lg bg-white text-red-700 hover:bg-red-50 text-xs font-bold cursor-pointer shadow-sm transition-all"
                        >
                          ⚡ Renew for 7 Days
                        </button>
                      </div>
                    )}
                    {!flier.isActive && !expired && (
                      <div className="absolute inset-0 bg-white/80 flex items-center justify-center z-10">
                        <span className="px-2.5 py-1 rounded-md bg-amber-50 text-amber-700 border border-amber-300 text-xs font-bold uppercase">
                          Hidden from Website
                        </span>
                      </div>
                    )}
                  </div>

                  <p className="text-[11.5px] text-[#4b5563] truncate">
                    <span className="text-[#9ca3af] font-semibold">Target Link:</span> {flier.link}
                  </p>
                </div>

                {/* Card Footer Controls */}
                <div className="mt-4 pt-3.5 border-t border-[#f3f4f6] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(flier._id)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors border ${
                        flier.isActive
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                          : 'bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-200'
                      }`}
                    >
                      {flier.isActive ? 'Active' : 'Hidden'}
                    </button>
                    <span className="text-[11px] text-[#9ca3af] font-semibold">Order: {flier.sortOrder}</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {expired && (
                      <button
                        type="button"
                        onClick={() => handleRenew(flier._id, 7)}
                        className="px-2.5 py-1 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-300 text-xs font-bold cursor-pointer transition-colors"
                        title="Extend validity for 7 more days"
                      >
                        ⚡ Renew (+7d)
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openEditModal(flier)}
                      className="px-2.5 py-1 rounded-md bg-[#f3f4f6] hover:bg-[#e5e7eb] text-[#1f2937] text-xs font-semibold cursor-pointer transition-colors border border-[#e5e7eb]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmId(flier._id)}
                      className="px-2.5 py-1 rounded-md bg-red-50 hover:bg-red-100 text-[#dc1414] text-xs font-semibold cursor-pointer transition-colors border border-red-200"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="bg-white border border-[#e5e7eb] rounded-2xl max-w-xl w-full p-5 sm:p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto text-[#111827]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#e5e7eb] mb-4">
              <h2 className="text-lg font-black text-[#111827]">
                {editingFlyer
                  ? (formData.isBanner ? 'Edit Home Banner' : 'Edit Campaign')
                  : (formData.isBanner ? 'Upload Home Banner' : 'Publish Campaign')}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 text-[#374151] flex items-center justify-center cursor-pointer transition-colors"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              {/* Mode Switcher: Flyer vs Permanent Home Banner */}
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#f3f4f6]">
                <button
                  type="button"
                  onClick={() =>
                    setFormData((prev) => ({
                      ...prev,
                      isBanner: true,
                      validFrom: '',
                      validUntil: '',
                    }))
                  }
                  className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    formData.isBanner
                      ? 'bg-[#111827] text-white shadow-xs'
                      : 'text-[#4b5563] hover:text-[#111827]'
                  }`}
                >
                  Home Banner (No Expiry)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setFormData((prev) => ({
                      ...prev,
                      isBanner: false,
                      validUntil: prev.validUntil || getDefaultExpiryDate(7),
                    }))
                  }
                  className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    !formData.isBanner
                      ? 'bg-[#dc1414] text-white shadow-xs'
                      : 'text-[#4b5563] hover:text-[#111827]'
                  }`}
                >
                  Flyer / Campaign (Scheduled)
                </button>
              </div>

              {formData.isBanner && (
                <div className="rounded-xl bg-[#f8f9fb] border border-[#e5e7eb] p-4 space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-[#111827] mb-1">
                      Banner Image (Required — Never Expires) *
                    </label>
                    <p className="text-[11px] text-[#6b7280] mb-2">
                      Sirf banner image upload karein. Baaki sabhi fields optional hain.
                    </p>
                    <div className="flex items-center gap-3">
                      {imagePreview && (
                        <div className="w-24 h-16 rounded-lg bg-white border border-[#d6dae2] overflow-hidden flex items-center justify-center shrink-0 p-1">
                          <img src={imagePreview} alt="Banner Preview" className="max-h-full max-w-full object-contain" />
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="text-xs text-[#6b7280] file:mr-2 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-[#111827] file:text-white file:text-xs file:font-bold hover:file:bg-[#374151] cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Title En & Ar */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#374151] mb-1">
                    {formData.isBanner ? 'Banner Title (Optional)' : 'Flier Title (English) *'}
                  </label>
                  <input
                    type="text"
                    required={!formData.isBanner}
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder={formData.isBanner ? 'Optional title...' : 'e.g. Gaming Flier — Issue 01'}
                    className="w-full bg-[#f8f9fb] border border-[#d6dae2] rounded-lg px-3 py-2 text-xs text-[#111827] focus:bg-white focus:outline-none focus:border-[#dc1414]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#374151] mb-1">
                    Flier Title (Arabic)
                  </label>
                  <input
                    type="text"
                    dir="rtl"
                    value={formData.titleAr}
                    onChange={(e) => setFormData({ ...formData, titleAr: e.target.value })}
                    placeholder="نشرة أجهزة الألعاب..."
                    className="w-full bg-[#f8f9fb] border border-[#d6dae2] rounded-lg px-3 py-2 text-xs text-[#111827] focus:bg-white focus:outline-none focus:border-[#dc1414]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#374151] mb-1">Campaign description (English)</label>
                  <textarea
                    rows={2}
                    value={formData.subtitle}
                    onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                    className="w-full bg-[#f8f9fb] border border-[#d6dae2] rounded-lg px-3 py-2 text-xs text-[#111827]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#374151] mb-1">Campaign description (Arabic)</label>
                  <textarea
                    rows={2}
                    dir="rtl"
                    value={formData.subtitleAr}
                    onChange={(e) => setFormData({ ...formData, subtitleAr: e.target.value })}
                    className="w-full bg-[#f8f9fb] border border-[#d6dae2] rounded-lg px-3 py-2 text-xs text-[#111827]"
                  />
                </div>
              </div>

              {/* Division / Category & Issue */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#374151] mb-1">
                    Store Division / Category *
                  </label>
                  <select
                    value={formData.category}
                    onChange={handleCategorySelect}
                    className="w-full bg-[#f8f9fb] border border-[#d6dae2] rounded-lg px-3 py-2 text-xs text-[#111827] focus:bg-white focus:outline-none focus:border-[#dc1414]"
                  >
                    {CATEGORY_OPTIONS.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#374151] mb-1">
                    Issue Tag
                  </label>
                  <input
                    type="text"
                    value={formData.issueNumber}
                    onChange={(e) => setFormData({ ...formData, issueNumber: e.target.value })}
                    placeholder="e.g. Issue 01"
                    className="w-full bg-[#f8f9fb] border border-[#d6dae2] rounded-lg px-3 py-2 text-xs text-[#111827] focus:bg-white focus:outline-none focus:border-[#dc1414]"
                  />
                </div>
              </div>

              {/* Accent Color */}
              <div>
                <label className="block text-xs font-bold text-[#374151] mb-1">
                  Accent Color
                </label>
                <div className="flex items-center gap-2">
                  {COLOR_PRESETS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setFormData({ ...formData, accentColor: color })}
                      style={{ backgroundColor: color }}
                      className={`w-7 h-7 rounded-full transition-transform cursor-pointer ${
                        formData.accentColor === color ? 'scale-125 ring-2 ring-gray-400' : 'opacity-80'
                      }`}
                    />
                  ))}
                  <input
                    type="text"
                    value={formData.accentColor}
                    onChange={(e) => setFormData({ ...formData, accentColor: e.target.value })}
                    className="bg-[#f8f9fb] border border-[#d6dae2] rounded px-2 py-1 text-xs text-[#111827] w-24 text-center font-mono ml-2 focus:bg-white"
                  />
                </div>
              </div>

              {/* Schedule dates (only for Flyer/Campaign mode; Home Banners never expire) */}
              {!formData.isBanner && (
              <div className="bg-[#f8f9fb] border border-[#e5e7eb] rounded-xl p-3.5 space-y-2">
                <div className="flex items-center justify-between flex-wrap gap-1">
                  <label className="block text-xs font-bold text-[#111827]">
                    Campaign schedule (Qatar time)
                  </label>
                  {formData.validUntil && new Date(formData.validUntil) < new Date() && (
                    <span className="text-[10.5px] font-bold text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
                      ⚠️ Date is in the past (Will show as EXPIRED)
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="text-xs font-semibold text-[#374151]">
                    Starts (optional)
                    <input
                      type="date"
                      value={formData.validFrom}
                      onChange={(e) => setFormData({ ...formData, validFrom: e.target.value })}
                      className="mt-1 w-full bg-white border border-[#d6dae2] rounded-lg px-3 py-2 text-xs text-[#111827]"
                    />
                  </label>
                  <label className="text-xs font-semibold text-[#374151]">
                    Expires (required)
                    <input
                      type="date"
                      required={!formData.isBanner}
                      value={formData.validUntil}
                      onChange={(e) => setFormData({ ...formData, validUntil: e.target.value })}
                      className="mt-1 w-full bg-white border border-[#d6dae2] rounded-lg px-3 py-2 text-xs text-[#111827]"
                    />
                  </label>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[11px] text-[#6b7280] font-medium mr-1">Quick Presets:</span>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, validUntil: getDefaultExpiryDate(7) })}
                    className="text-[10.5px] px-2 py-1 rounded bg-white border border-gray-200 text-[#374151] hover:bg-gray-100 font-medium cursor-pointer"
                  >
                    +7 Days (1 Week)
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, validUntil: getDefaultExpiryDate(14) })}
                    className="text-[10.5px] px-2 py-1 rounded bg-white border border-gray-200 text-[#374151] hover:bg-gray-100 font-medium cursor-pointer"
                  >
                    +14 Days (2 Weeks)
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, validUntil: getDefaultExpiryDate(30) })}
                    className="text-[10.5px] px-2 py-1 rounded bg-white border border-gray-200 text-[#374151] hover:bg-gray-100 font-medium cursor-pointer"
                  >
                    +30 Days (1 Month)
                  </button>
                </div>
                <p className="text-[11px] text-[#6b7280]">
                  This campaign is hidden automatically before its start date and after its expiry date.
                </p>
              </div>
              )}

              {/* Cover Image Upload / URL (for Flyer mode) */}
              {!formData.isBanner && (
              <div>
                <label className="block text-xs font-bold text-[#374151] mb-1">
                  Cover Mockup Image
                </label>
                <div className="flex items-center gap-3">
                  {imagePreview && (
                    <div className="w-16 h-16 rounded-lg bg-[#f8f9fb] border border-[#d6dae2] overflow-hidden flex items-center justify-center shrink-0 p-1">
                      <img src={imagePreview} alt="Preview" className="max-h-full max-w-full object-contain" />
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="text-xs text-[#6b7280] file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-gray-100 file:text-[#111827] file:text-xs file:font-bold hover:file:bg-gray-200 cursor-pointer"
                  />
                </div>
              </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#374151] mb-1">
                  Arabic artwork URL (optional)
                </label>
                <input
                  type="url"
                  value={formData.coverImageAr}
                  onChange={(e) => setFormData({ ...formData, coverImageAr: e.target.value })}
                  placeholder="https://..."
                  className="w-full bg-[#f8f9fb] border border-[#d6dae2] rounded-lg px-3 py-2 text-xs text-[#111827]"
                />
              </div>

              {/* Target Link & Sort Order */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#374151] mb-1">
                    Storefront Target Link
                  </label>
                  <input
                    type="text"
                    value={formData.link}
                    onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                    placeholder="/products?category=gaming"
                    className="w-full bg-[#f8f9fb] border border-[#d6dae2] rounded-lg px-3 py-2 text-xs text-[#111827] focus:bg-white focus:outline-none focus:border-[#dc1414]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#374151] mb-1">
                    Campaign product SKUs
                  </label>
                  <input
                    type="text"
                    value={formData.productSkus}
                    onChange={(e) => setFormData({ ...formData, productSkus: e.target.value })}
                    placeholder="SKU-001, SKU-002"
                    className="w-full bg-[#f8f9fb] border border-[#d6dae2] rounded-lg px-3 py-2 text-xs text-[#111827]"
                  />
                  <p className="mt-1 text-[11px] text-[#64748b]">
                    Only active, in-stock SKUs are accepted. Product prices and stock are loaded live from the catalog.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#374151] mb-1">
                    Display Sort Order
                  </label>
                  <input
                    type="number"
                    value={formData.sortOrder}
                    onChange={(e) => setFormData({ ...formData, sortOrder: e.target.value })}
                    className="w-full bg-[#f8f9fb] border border-[#d6dae2] rounded-lg px-3 py-2 text-xs text-[#111827] focus:bg-white focus:outline-none focus:border-[#dc1414]"
                  />
                </div>
              </div>

              {/* Active Toggle */}
              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="flierActiveCheckbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-4 h-4 rounded border-gray-300 text-[#dc1414] focus:ring-[#dc1414] cursor-pointer"
                />
                <label htmlFor="flierActiveCheckbox" className="text-xs text-[#374151] font-semibold cursor-pointer">
                  Publish Live to Website Storefront Immediately
                </label>
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-[#e5e7eb] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-[#374151] font-bold text-xs cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-[#dc1414] hover:bg-[#b91010] text-white font-bold text-xs cursor-pointer transition-colors shadow-sm disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editingFlyer ? 'Save Changes' : 'Publish Flier'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setDeleteConfirmId(null)}
        >
          <div
            className="bg-white border border-[#e5e7eb] rounded-2xl max-w-sm w-full p-5 shadow-2xl text-center text-[#111827]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 rounded-full bg-red-100 text-[#dc1414] flex items-center justify-center mx-auto mb-3 text-xl font-bold">
              ⚠️
            </div>
            <h3 className="text-base font-black text-[#111827]">Delete Promotional Flier?</h3>
            <p className="text-xs text-[#4b5563] mt-1.5">
              This will remove this flier card from the website homepage immediately.
            </p>
            <div className="mt-5 flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2 rounded-xl bg-gray-100 text-[#374151] font-bold text-xs cursor-pointer hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(deleteConfirmId)}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs cursor-pointer shadow-sm"
              >
                Yes, Delete Flier
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
