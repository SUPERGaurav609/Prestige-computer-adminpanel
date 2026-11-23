import { useEffect, useState } from 'react'
import { policyService } from '../../services/policyService'
import { SearchIcon, CloseIcon } from '../../components/common/Icons'

const DEFAULT_PAGE_META = {
  policies: { icon: '📜', category: 'Legal & Guarantee', path: '/policies' },
  terms: { icon: '⚖️', category: 'Terms of Sale', path: '/terms' },
  privacy: { icon: '🔒', category: 'Data & Privacy', path: '/privacy' },
  'refund-policy': { icon: '🔄', category: 'Returns & QC', path: '/refund-policy' },
  'shipping-policy': { icon: '🚚', category: 'Delivery Logistics', path: '/shipping-policy' },
  warranty: { icon: '🛡️', category: 'Warranty Terms', path: '/warranty' },
  about: { icon: '🏢', category: 'Corporate Story', path: '/about' },
  faq: { icon: '❓', category: 'Knowledge Base', path: '/faq' },
}

export default function Policies() {
  const [policies, setPolicies] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedPolicy, setSelectedPolicy] = useState(null)
  const [isEditorOpen, setIsEditorOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('sections') // 'sections' | 'meta' | 'highlights' | 'faqs' | 'preview'
  const [isSaving, setIsSaving] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [previewLang, setPreviewLang] = useState('en')

  // Form state for editing
  const [editForm, setEditForm] = useState({
    title: '',
    titleAr: '',
    subtitle: '',
    subtitleAr: '',
    badge: '',
    badgeAr: '',
    lastUpdated: '',
    content: '',
    contentAr: '',
    isPublished: true,
    sections: [],
    highlights: [],
    faqs: [],
  })

  const loadPolicies = async () => {
    setLoading(true)
    try {
      const data = await policyService.getAllPolicies()
      if (Array.isArray(data)) {
        setPolicies(data)
      }
    } catch (err) {
      console.warn('Failed to load policies:', err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPolicies()
  }, [])

  const handleOpenEdit = (policy) => {
    setSelectedPolicy(policy)
    setEditForm({
      title: policy.title || '',
      titleAr: policy.titleAr || '',
      subtitle: policy.subtitle || '',
      subtitleAr: policy.subtitleAr || '',
      badge: policy.badge || 'Official Policy',
      badgeAr: policy.badgeAr || 'وثيقة رسمية',
      lastUpdated: policy.lastUpdated || 'November 2026',
      content: policy.content || '',
      contentAr: policy.contentAr || '',
      isPublished: policy.isPublished !== false,
      sections: Array.isArray(policy.sections) ? JSON.parse(JSON.stringify(policy.sections)) : [],
      highlights: Array.isArray(policy.highlights) ? JSON.parse(JSON.stringify(policy.highlights)) : [],
      faqs: Array.isArray(policy.faqs) ? JSON.parse(JSON.stringify(policy.faqs)) : [],
    })
    setActiveTab(policy.slug === 'faq' ? 'faqs' : 'sections')
    setIsEditorOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!selectedPolicy) return

    setIsSaving(true)
    try {
      const updated = await policyService.updatePolicy(selectedPolicy.slug, editForm)
      setFeedback(`"${updated.title}" saved & published successfully!`)
      setPolicies((prev) =>
        prev.map((p) => (p.slug === selectedPolicy.slug ? updated : p))
      )
      setTimeout(() => setFeedback(''), 4000)
      setIsEditorOpen(false)
    } catch (err) {
      alert(err.message || 'Failed to update policy')
    } finally {
      setIsSaving(false)
    }
  }

  // Section helpers
  const handleAddSection = () => {
    setEditForm((prev) => ({
      ...prev,
      sections: [
        ...prev.sections,
        {
          id: `sec-${Date.now()}`,
          heading: 'New Section Heading',
          headingAr: 'عنوان البند الجديد',
          body: 'Detailed clause text description...',
          bodyAr: 'تفاصيل البند والسياسة...',
          bullets: ['Condition bullet point 1'],
          bulletsAr: ['نقطة توضيحية 1'],
        },
      ],
    }))
  }

  const handleRemoveSection = (idx) => {
    setEditForm((prev) => ({
      ...prev,
      sections: prev.sections.filter((_, i) => i !== idx),
    }))
  }

  // FAQ helpers
  const handleAddFaq = () => {
    setEditForm((prev) => ({
      ...prev,
      faqs: [
        ...prev.faqs,
        {
          id: `faq-${Date.now()}`,
          category: 'General',
          question: 'New Frequently Asked Question?',
          questionAr: 'السؤال الشائع الجديد؟',
          answer: 'Detailed answer explanation here...',
          answerAr: 'إجابة السؤال بالتفصيل...',
        },
      ],
    }))
  }

  const handleRemoveFaq = (idx) => {
    setEditForm((prev) => ({
      ...prev,
      faqs: prev.faqs.filter((_, i) => i !== idx),
    }))
  }

  const filteredPolicies = policies.filter((p) => {
    const q = searchQuery.toLowerCase().trim()
    if (!q) return true
    return (
      p.title?.toLowerCase().includes(q) ||
      p.titleAr?.toLowerCase().includes(q) ||
      p.slug?.toLowerCase().includes(q)
    )
  })

  return (
    <div className="flex flex-col gap-6">
      {/* Top Banner Header */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#dc1414]" />
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">
              Content &amp; Policy Pages (CMS)
            </h1>
          </div>
          <p className="text-xs text-gray-500 mt-1 max-w-2xl leading-relaxed">
            Manage, edit, and publish dynamic content, warranties, legal terms, and FAQs across the Qatar website with full bilingual (English &amp; Arabic) live sync.
          </p>
        </div>

        {feedback && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-semibold text-emerald-800 animate-fade-in">
            {feedback}
          </div>
        )}
      </div>

      {/* Search & Actions Bar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search policies by title or slug..."
            className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 outline-none focus:border-[#dc1414] focus:ring-1 focus:ring-[#dc1414]"
          />
          <SearchIcon className="w-4 h-4 text-gray-400 absolute left-3 top-2.5 pointer-events-none" />
        </div>

        <span className="text-xs font-medium text-gray-500">
          Showing {filteredPolicies.length} policy documents
        </span>
      </div>

      {/* Policies Grid */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-500 text-xs">
          Loading CMS policy documents from MongoDB...
        </div>
      ) : filteredPolicies.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-12 text-center text-gray-500 text-xs">
          No matching policies found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPolicies.map((policy) => {
            const meta = DEFAULT_PAGE_META[policy.slug] || {
              icon: '📄',
              category: 'CMS Page',
              path: `/${policy.slug}`,
            }

            return (
              <div
                key={policy._id || policy.slug}
                className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs hover:border-[#dc1414]/40 hover:shadow-md transition-all flex flex-col justify-between gap-4 group"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{meta.icon}</span>
                      <div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                          {meta.category}
                        </span>
                        <h3 className="text-sm font-bold text-gray-900 group-hover:text-[#dc1414] transition-colors leading-snug">
                          {policy.title}
                        </h3>
                      </div>
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                        policy.isPublished !== false
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {policy.isPublished !== false ? 'Live Published' : 'Draft'}
                    </span>
                  </div>

                  {policy.titleAr && (
                    <p className="text-xs font-semibold text-gray-500 font-arabic truncate mb-1">
                      {policy.titleAr}
                    </p>
                  )}

                  <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                    {policy.subtitle || 'Official store policy document for Prestige Computers.'}
                  </p>
                </div>

                <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                  <div className="flex flex-col text-[11px] text-gray-400">
                    <span className="font-mono text-[10px] text-gray-500">/{policy.slug}</span>
                    <span>{policy.lastUpdated || 'Updated 2026'}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={`http://localhost:3000${meta.path}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-700 text-xs font-semibold transition-colors"
                      title="View live website page"
                    >
                      View Live ↗
                    </a>
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(policy)}
                      className="px-3 py-1.5 rounded-lg bg-[#dc1414] hover:bg-[#b91c1c] text-white text-xs font-bold transition-colors cursor-pointer shadow-xs"
                    >
                      Edit Content
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Full-Featured Policy Editor Modal */}
      {isEditorOpen && selectedPolicy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-5 overflow-y-auto animate-fade-in">
          <div className="bg-white rounded-3xl max-w-4xl w-full p-6 shadow-2xl relative my-auto max-h-[92vh] flex flex-col border border-gray-200 animate-scale-up">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-gray-150 shrink-0">
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-full bg-[#dc1414]" />
                <div>
                  <h2 className="text-lg font-bold text-gray-900 leading-tight">
                    Edit Document: {selectedPolicy.title}
                  </h2>
                  <p className="text-xs text-gray-500 font-mono">
                    Endpoint: /api/v1/policies/{selectedPolicy.slug} &bull; Website: /{selectedPolicy.slug}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEditorOpen(false)}
                className="p-1 rounded-xl text-gray-400 hover:text-gray-900 hover:bg-gray-100 transition-colors"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>

            {/* Navigation Tabs inside Editor */}
            <div className="flex items-center gap-2 pt-3 border-b border-gray-100 overflow-x-auto text-xs shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('sections')}
                className={`pb-2.5 px-3 font-bold border-b-2 transition-all cursor-pointer ${
                  activeTab === 'sections'
                    ? 'border-[#dc1414] text-[#dc1414]'
                    : 'border-transparent text-gray-500 hover:text-gray-900'
                }`}
              >
                Structured Clauses &amp; Sections ({editForm.sections.length})
              </button>

              {selectedPolicy.slug === 'faq' && (
                <button
                  type="button"
                  onClick={() => setActiveTab('faqs')}
                  className={`pb-2.5 px-3 font-bold border-b-2 transition-all cursor-pointer ${
                    activeTab === 'faqs'
                      ? 'border-[#dc1414] text-[#dc1414]'
                      : 'border-transparent text-gray-500 hover:text-gray-900'
                  }`}
                >
                  Q&amp;A List ({editForm.faqs.length})
                </button>
              )}

              {selectedPolicy.highlights?.length > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveTab('highlights')}
                  className={`pb-2.5 px-3 font-bold border-b-2 transition-all cursor-pointer ${
                    activeTab === 'highlights'
                      ? 'border-[#dc1414] text-[#dc1414]'
                      : 'border-transparent text-gray-500 hover:text-gray-900'
                  }`}
                >
                  Key Highlights ({editForm.highlights.length})
                </button>
              )}

              <button
                type="button"
                onClick={() => setActiveTab('meta')}
                className={`pb-2.5 px-3 font-bold border-b-2 transition-all cursor-pointer ${
                  activeTab === 'meta'
                    ? 'border-[#dc1414] text-[#dc1414]'
                    : 'border-transparent text-gray-500 hover:text-gray-900'
                }`}
              >
                Header Titles &amp; Badge
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('preview')}
                className={`pb-2.5 px-3 font-bold border-b-2 transition-all cursor-pointer ${
                  activeTab === 'preview'
                    ? 'border-[#dc1414] text-[#dc1414]'
                    : 'border-transparent text-gray-500 hover:text-gray-900'
                }`}
              >
                Live Preview
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSave} className="flex-1 overflow-y-auto py-4 space-y-4">
              {/* TAB 1: Structured Sections */}
              {activeTab === 'sections' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-gray-500">
                      Manage numbered policy clauses, warranties, return windows, and bullet terms in English &amp; Arabic.
                    </p>
                    <button
                      type="button"
                      onClick={handleAddSection}
                      className="px-3 py-1.5 bg-[#fef2f2] text-[#dc1414] hover:bg-[#fee2e2] text-xs font-bold rounded-lg transition-colors cursor-pointer"
                    >
                      + Add New Section
                    </button>
                  </div>

                  {editForm.sections.map((sec, idx) => (
                    <div
                      key={sec.id || idx}
                      className="bg-gray-50 p-4 rounded-2xl border border-gray-200 space-y-3 relative"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-gray-700 uppercase tracking-wider">
                          Section {idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveSection(idx)}
                          className="text-xs text-red-500 hover:text-red-700 font-bold cursor-pointer"
                        >
                          Remove Section &times;
                        </button>
                      </div>

                      {/* Headings */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                            Heading (English) *
                          </label>
                          <input
                            type="text"
                            value={sec.heading || ''}
                            onChange={(e) => {
                              const updated = [...editForm.sections]
                              updated[idx].heading = e.target.value
                              setEditForm({ ...editForm, sections: updated })
                            }}
                            className="w-full text-xs bg-white border border-gray-300 rounded-xl px-3 py-2 outline-none focus:border-[#dc1414]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                            Heading (العربية)
                          </label>
                          <input
                            type="text"
                            value={sec.headingAr || ''}
                            onChange={(e) => {
                              const updated = [...editForm.sections]
                              updated[idx].headingAr = e.target.value
                              setEditForm({ ...editForm, sections: updated })
                            }}
                            className="w-full text-xs bg-white border border-gray-300 rounded-xl px-3 py-2 outline-none focus:border-[#dc1414] font-arabic"
                          />
                        </div>
                      </div>

                      {/* Body Description */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                            Body Clause Description (English)
                          </label>
                          <textarea
                            rows={3}
                            value={sec.body || ''}
                            onChange={(e) => {
                              const updated = [...editForm.sections]
                              updated[idx].body = e.target.value
                              setEditForm({ ...editForm, sections: updated })
                            }}
                            className="w-full text-xs bg-white border border-gray-300 rounded-xl p-2.5 outline-none focus:border-[#dc1414]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                            Body Clause Description (العربية)
                          </label>
                          <textarea
                            rows={3}
                            value={sec.bodyAr || ''}
                            onChange={(e) => {
                              const updated = [...editForm.sections]
                              updated[idx].bodyAr = e.target.value
                              setEditForm({ ...editForm, sections: updated })
                            }}
                            className="w-full text-xs bg-white border border-gray-300 rounded-xl p-2.5 outline-none focus:border-[#dc1414] font-arabic"
                          />
                        </div>
                      </div>

                      {/* Bullets */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-[11px] font-semibold text-gray-700">
                            Bullet Points (One per line)
                          </label>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <textarea
                            rows={3}
                            placeholder="Bullet 1&#10;Bullet 2"
                            value={(sec.bullets || []).join('\n')}
                            onChange={(e) => {
                              const updated = [...editForm.sections]
                              updated[idx].bullets = e.target.value.split('\n').filter(Boolean)
                              setEditForm({ ...editForm, sections: updated })
                            }}
                            className="w-full text-xs bg-white border border-gray-300 rounded-xl p-2 outline-none focus:border-[#dc1414]"
                          />
                          <textarea
                            rows={3}
                            placeholder="نقطة 1&#10;نقطة 2"
                            value={(sec.bulletsAr || []).join('\n')}
                            onChange={(e) => {
                              const updated = [...editForm.sections]
                              updated[idx].bulletsAr = e.target.value.split('\n').filter(Boolean)
                              setEditForm({ ...editForm, sections: updated })
                            }}
                            className="w-full text-xs bg-white border border-gray-300 rounded-xl p-2 outline-none focus:border-[#dc1414] font-arabic"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* TAB 2: Metadata & Header */}
              {activeTab === 'meta' && (
                <div className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                        Page Title (English) *
                      </label>
                      <input
                        type="text"
                        required
                        value={editForm.title}
                        onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                        className="w-full text-xs bg-white border border-gray-300 rounded-xl px-3 py-2 outline-none focus:border-[#dc1414]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                        Page Title (العربية)
                      </label>
                      <input
                        type="text"
                        value={editForm.titleAr}
                        onChange={(e) => setEditForm({ ...editForm, titleAr: e.target.value })}
                        className="w-full text-xs bg-white border border-gray-300 rounded-xl px-3 py-2 outline-none focus:border-[#dc1414] font-arabic"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                        Subtitle (English)
                      </label>
                      <textarea
                        rows={2}
                        value={editForm.subtitle}
                        onChange={(e) => setEditForm({ ...editForm, subtitle: e.target.value })}
                        className="w-full text-xs bg-white border border-gray-300 rounded-xl p-2 outline-none focus:border-[#dc1414]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                        Subtitle (العربية)
                      </label>
                      <textarea
                        rows={2}
                        value={editForm.subtitleAr}
                        onChange={(e) => setEditForm({ ...editForm, subtitleAr: e.target.value })}
                        className="w-full text-xs bg-white border border-gray-300 rounded-xl p-2 outline-none focus:border-[#dc1414] font-arabic"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                        Badge (English)
                      </label>
                      <input
                        type="text"
                        value={editForm.badge}
                        onChange={(e) => setEditForm({ ...editForm, badge: e.target.value })}
                        className="w-full text-xs bg-white border border-gray-300 rounded-xl px-3 py-2 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                        Badge (العربية)
                      </label>
                      <input
                        type="text"
                        value={editForm.badgeAr}
                        onChange={(e) => setEditForm({ ...editForm, badgeAr: e.target.value })}
                        className="w-full text-xs bg-white border border-gray-300 rounded-xl px-3 py-2 outline-none font-arabic"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-700 mb-1">
                        Last Updated Text
                      </label>
                      <input
                        type="text"
                        value={editForm.lastUpdated}
                        onChange={(e) => setEditForm({ ...editForm, lastUpdated: e.target.value })}
                        className="w-full text-xs bg-white border border-gray-300 rounded-xl px-3 py-2 outline-none"
                      />
                    </div>
                  </div>

                  <label className="flex items-center gap-2 cursor-pointer pt-2">
                    <input
                      type="checkbox"
                      checked={editForm.isPublished}
                      onChange={(e) => setEditForm({ ...editForm, isPublished: e.target.checked })}
                      className="accent-[#dc1414] w-4 h-4"
                    />
                    <span className="text-xs font-bold text-gray-800">
                      Publish this document live on website
                    </span>
                  </label>
                </div>
              )}

              {/* TAB 3: FAQs */}
              {activeTab === 'faqs' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-gray-500">
                      Manage FAQs shown on the website Knowledge Base page.
                    </p>
                    <button
                      type="button"
                      onClick={handleAddFaq}
                      className="px-3 py-1.5 bg-[#fef2f2] text-[#dc1414] hover:bg-[#fee2e2] text-xs font-bold rounded-lg transition-colors cursor-pointer"
                    >
                      + Add New FAQ
                    </button>
                  </div>

                  {editForm.faqs.map((faq, idx) => (
                    <div key={faq.id || idx} className="bg-gray-50 p-3.5 rounded-2xl border border-gray-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-gray-700">Question {idx + 1}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveFaq(idx)}
                          className="text-xs text-red-500 hover:text-red-700 font-bold"
                        >
                          Delete &times;
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          placeholder="Question (English)"
                          value={faq.question || ''}
                          onChange={(e) => {
                            const updated = [...editForm.faqs]
                            updated[idx].question = e.target.value
                            setEditForm({ ...editForm, faqs: updated })
                          }}
                          className="w-full text-xs bg-white border border-gray-300 rounded-xl px-3 py-1.5 outline-none"
                        />
                        <input
                          type="text"
                          placeholder="السؤال (العربية)"
                          value={faq.questionAr || ''}
                          onChange={(e) => {
                            const updated = [...editForm.faqs]
                            updated[idx].questionAr = e.target.value
                            setEditForm({ ...editForm, faqs: updated })
                          }}
                          className="w-full text-xs bg-white border border-gray-300 rounded-xl px-3 py-1.5 outline-none font-arabic"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <textarea
                          rows={2}
                          placeholder="Answer (English)"
                          value={faq.answer || ''}
                          onChange={(e) => {
                            const updated = [...editForm.faqs]
                            updated[idx].answer = e.target.value
                            setEditForm({ ...editForm, faqs: updated })
                          }}
                          className="w-full text-xs bg-white border border-gray-300 rounded-xl p-2 outline-none"
                        />
                        <textarea
                          rows={2}
                          placeholder="الإجابة (العربية)"
                          value={faq.answerAr || ''}
                          onChange={(e) => {
                            const updated = [...editForm.faqs]
                            updated[idx].answerAr = e.target.value
                            setEditForm({ ...editForm, faqs: updated })
                          }}
                          className="w-full text-xs bg-white border border-gray-300 rounded-xl p-2 outline-none font-arabic"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* TAB 4: Live Preview */}
              {activeTab === 'preview' && (
                <div className="bg-[#f8fafc] p-5 rounded-2xl border border-gray-200 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-gray-200">
                    <span className="text-xs font-bold text-gray-700">Preview Language:</span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPreviewLang('en')}
                        className={`px-3 py-1 rounded-lg text-xs font-bold ${
                          previewLang === 'en' ? 'bg-[#dc1414] text-white' : 'bg-white border text-gray-700'
                        }`}
                      >
                        English
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewLang('ar')}
                        className={`px-3 py-1 rounded-lg text-xs font-bold ${
                          previewLang === 'ar' ? 'bg-[#dc1414] text-white' : 'bg-white border text-gray-700'
                        }`}
                      >
                        العربية
                      </button>
                    </div>
                  </div>

                  <div className={previewLang === 'ar' ? 'font-arabic text-right' : 'text-left'}>
                    <span className="text-[11px] font-bold bg-[#fee2e2] text-[#dc1414] px-2.5 py-0.5 rounded-full">
                      {previewLang === 'ar' ? editForm.badgeAr || editForm.badge : editForm.badge}
                    </span>
                    <h1 className="text-xl font-black text-gray-900 mt-2">
                      {previewLang === 'ar' ? editForm.titleAr || editForm.title : editForm.title}
                    </h1>
                    <p className="text-xs text-gray-600 mt-1">
                      {previewLang === 'ar' ? editForm.subtitleAr || editForm.subtitle : editForm.subtitle}
                    </p>

                    <div className="mt-4 space-y-4 divide-y divide-gray-200">
                      {editForm.sections.map((sec, i) => (
                        <div key={i} className="pt-3">
                          <h3 className="text-sm font-bold text-gray-900">
                            {previewLang === 'ar' ? sec.headingAr || sec.heading : sec.heading}
                          </h3>
                          <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                            {previewLang === 'ar' ? sec.bodyAr || sec.body : sec.body}
                          </p>
                          {(previewLang === 'ar' ? sec.bulletsAr || sec.bullets : sec.bullets)?.length > 0 && (
                            <ul className="list-disc list-inside mt-2 text-xs text-gray-700 space-y-1">
                              {(previewLang === 'ar' ? sec.bulletsAr || sec.bullets : sec.bullets).map((b, bi) => (
                                <li key={bi}>{b}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Bottom Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-150">
                <button
                  type="button"
                  onClick={() => setIsEditorOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-xl text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2 bg-[#dc1414] hover:bg-[#b91c1c] text-white text-xs font-bold rounded-xl transition-all shadow-md disabled:opacity-60 cursor-pointer"
                >
                  {isSaving ? 'Saving & Publishing...' : 'Save & Publish Live'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
