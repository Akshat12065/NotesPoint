import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  CheckCircle2, FileText, MessageSquareText, Star, TrendingUp,
  UploadCloud, WalletCards, X, Loader2, ImagePlus, FilePlus2, BookOpen,
} from 'lucide-react'
import DashboardMetric from '../components/DashboardMetric'
import PageShell from '../components/PageShell'
import Stat from '../components/Stat'
import FormField from '../components/FormField'
import SelectField from '../components/SelectField'
import { getSellerNotes, uploadNote } from '../api'

const CLASS_OPTIONS = ['8', '9', '10', '11', '12']
const SUBJECT_OPTIONS = {
  8: ['Mathematics', 'Science', 'Social Studies', 'English'],
  9: ['Mathematics', 'Physics Basics', 'Chemistry Basics', 'Biology'],
  10: ['Mathematics', 'Science', 'History', 'English Grammar'],
  11: ['Physics', 'Chemistry', 'Mathematics', 'Accountancy', 'Economics'],
  12: ['Physics', 'Chemistry', 'Biology', 'Business Studies', 'Political Science'],
}

const SellerDashboard = memo(function SellerDashboard({ user }) {
  const [notes, setNotes]               = useState([])
  const [loading, setLoading]           = useState(true)
  const [error, setError]               = useState('')
  const [showForm, setShowForm]         = useState(false)
  const [form, setForm]                 = useState({ title: '', classLevel: '10', subject: 'Mathematics', topic: '', price: '', pages: '' })
  const [pdfFile, setPdfFile]           = useState(null)
  const [coverFile, setCoverFile]       = useState(null)
  const [coverPreview, setCoverPreview] = useState('')
  const [uploading, setUploading]       = useState(false)
  const [uploadError, setUploadError]   = useState('')
  const [uploadSuccess, setUploadSuccess] = useState('')
  const pdfRef   = useRef()
  const coverRef = useRef()

  const subjects = useMemo(() => SUBJECT_OPTIONS[form.classLevel] || [], [form.classLevel])

  useEffect(() => {
    getSellerNotes()
      .then(setNotes)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  const totalSold    = useMemo(() => notes.reduce((s, n) => s + n.sold, 0), [notes])
  const totalRevenue = useMemo(() => {
    const sum = notes.reduce((s, n) => s + (parseInt(n.revenue.replace(/[^0-9]/g, '')) || 0), 0)
    return `Rs ${sum.toLocaleString('en-IN')}`
  }, [notes])

  const updateForm = useCallback((field) => (e) => {
    const val = typeof e === 'string' ? e : e.target.value
    if (field === 'classLevel') {
      setForm((c) => ({ ...c, classLevel: val, subject: SUBJECT_OPTIONS[val]?.[0] || '' }))
    } else {
      setForm((c) => ({ ...c, [field]: val }))
    }
  }, [])

  const handleCoverChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setCoverFile(file)
    setCoverPreview(URL.createObjectURL(file))
  }
  const handlePdfChange = (e) => { const f = e.target.files?.[0]; if (f) setPdfFile(f) }

  const resetForm = () => {
    setForm({ title: '', classLevel: '10', subject: 'Mathematics', topic: '', price: '', pages: '' })
    setPdfFile(null); setCoverFile(null); setCoverPreview(''); setUploadError('')
  }

  const handleUpload = useCallback(async () => {
    setUploadError('')
    const { title, classLevel, subject, topic, price, pages } = form
    if (!title || !topic || !price) { setUploadError('Title, topic and price are required.'); return }
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('title', title)
      fd.append('classLevel', classLevel); fd.append('subject', subject)
      fd.append('topic', topic)
      fd.append('price', price.startsWith('Rs') ? price : `Rs ${price}`)
      fd.append('pages', parseInt(pages) || 1)
      if (pdfFile)   fd.append('pdf', pdfFile)
      if (coverFile) fd.append('cover', coverFile)
      const note = await uploadNote(fd)
      setNotes((c) => [note, ...c])
      resetForm(); setShowForm(false)
      setUploadSuccess('Note uploaded successfully and is now live!')
      setTimeout(() => setUploadSuccess(''), 5000)
    } catch (e) {
      setUploadError(e.message)
    } finally {
      setUploading(false)
    }
  }, [form, user.id, pdfFile, coverFile])

  return (
    <PageShell
      eyebrow="Seller dashboard"
      title="Your notes & performance"
      text="Track your listed notes, sales, and revenue."
      action={
        <button onClick={() => setShowForm(true)} className="btn-primary">
          <UploadCloud size={16} />
          Upload notes
        </button>
      }
    >
      {/* Metrics */}
      <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', marginBottom: '8px' }}>
        <DashboardMetric icon={<FileText size={22} />} label="Published notes" value={notes.length} />
        <DashboardMetric icon={<TrendingUp size={22} />} label="Total sold" value={totalSold} />
        <DashboardMetric icon={<WalletCards size={22} />} label="Total revenue" value={totalRevenue} />
      </div>

      {uploadSuccess && (
        <div style={{ margin: '16px 0', borderRadius: '12px', border: '1px solid #bbf7d0', background: '#f0fdf4', padding: '12px 16px', fontSize: '14px', fontWeight: 600, color: '#166534' }}>
          ✓ {uploadSuccess}
        </div>
      )}
      {error && (
        <div style={{ margin: '16px 0', borderRadius: '12px', border: '1px solid #fca5a5', background: '#fef2f2', padding: '12px 16px', fontSize: '14px', fontWeight: 600, color: '#dc2626' }}>
          {error}
        </div>
      )}

      {/* Upload modal */}
      {showForm && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(26,26,46,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', animation: 'fadeIn 0.2s ease' }}
          onClick={() => { setShowForm(false); resetForm() }}>
          <div className="panel animate-scale-in" style={{ width: '100%', maxWidth: '540px', padding: '28px', maxHeight: '90vh', overflowY: 'auto' }}
            onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
              <div>
                <p className="eyebrow">New listing</p>
                <h2 style={{ fontFamily: '"Playfair Display", serif', fontSize: '24px', fontWeight: 700, color: '#1a1a2e', marginTop: '4px' }}>Upload new notes</h2>
              </div>
              <button onClick={() => { setShowForm(false); resetForm() }} style={{ background: '#f8f5f0', border: 'none', cursor: 'pointer', borderRadius: '8px', padding: '7px', color: '#7a6a5a' }}>
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <FormField label="Title" placeholder="e.g. Class 12 Physics Numericals" value={form.title} onChange={updateForm('title')} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <SelectField label="Class"   value={form.classLevel} onChange={updateForm('classLevel')} options={CLASS_OPTIONS} />
                <SelectField label="Subject" value={form.subject}    onChange={updateForm('subject')}    options={subjects} />
              </div>
              <FormField label="Topic / Chapter" placeholder="e.g. Electrostatics" value={form.topic} onChange={updateForm('topic')} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <FormField label="Price (Rs)" placeholder="e.g. 149" value={form.price} onChange={updateForm('price')} />
                <FormField label="Pages"      placeholder="e.g. 42"  value={form.pages} onChange={updateForm('pages')} />
              </div>

              {/* Cover upload */}
              <div>
                <p className="field-label">Front Page / Cover Image</p>
                <div
                  onClick={() => coverRef.current?.click()}
                  style={{
                    minHeight: '120px', borderRadius: '12px',
                    border: '2px dashed #c8bfb4',
                    background: coverPreview ? '#fff' : '#faf8f5',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', transition: 'border-color 0.18s, background 0.18s', padding: '16px',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#1f3d36'; e.currentTarget.style.background = '#f0f5f0' }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#c8bfb4'; e.currentTarget.style.background = coverPreview ? '#fff' : '#faf8f5' }}
                >
                  {coverPreview
                    ? <img src={coverPreview} alt="preview" style={{ width: '100%', height: '100%', borderRadius: '8px', objectFit: 'contain', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }} />
                    : <>
                        <ImagePlus size={28} style={{ color: '#c8bfb4' }} />
                        <p style={{ marginTop: '8px', fontSize: '13px', fontWeight: 600, color: '#7a6a5a' }}>Click to upload cover image</p>
                        <p style={{ fontSize: '12px', color: '#b0a898' }}>PNG, JPG up to 5 MB</p>
                      </>
                  }
                  <input ref={coverRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleCoverChange} />
                </div>
                {coverFile && <p style={{ marginTop: '5px', fontSize: '12px', fontWeight: 600, color: '#1f3d36' }}>✓ {coverFile.name}</p>}
              </div>

              {/* PDF upload */}
              <div>
                <p className="field-label">Notes PDF File</p>
                <div
                  onClick={() => pdfRef.current?.click()}
                  style={{
                    borderRadius: '12px', border: '2px dashed #c8bfb4',
                    background: '#faf8f5',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', transition: 'border-color 0.18s, background 0.18s', padding: '20px',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#1f3d36'; e.currentTarget.style.background = '#f0f5f0' }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#c8bfb4'; e.currentTarget.style.background = '#faf8f5' }}
                >
                  <FilePlus2 size={28} style={{ color: '#c8bfb4' }} />
                  <p style={{ marginTop: '8px', fontSize: '13px', fontWeight: 600, color: '#7a6a5a' }}>Click to upload PDF notes</p>
                  <p style={{ fontSize: '12px', color: '#b0a898' }}>PDF up to 20 MB</p>
                  <input ref={pdfRef} type="file" accept="application/pdf" style={{ display: 'none' }} onChange={handlePdfChange} />
                </div>
                {pdfFile && <p style={{ marginTop: '5px', fontSize: '12px', fontWeight: 600, color: '#1f3d36' }}>✓ {pdfFile.name}</p>}
              </div>

              {uploadError && (
                <div style={{ borderRadius: '10px', border: '1px solid #fca5a5', background: '#fef2f2', padding: '10px 14px', fontSize: '13px', fontWeight: 600, color: '#dc2626' }}>
                  {uploadError}
                </div>
              )}

              <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={handleUpload} disabled={uploading} className="btn-primary" style={{ flex: 1, justifyContent: 'center', padding: '14px', opacity: uploading ? 0.6 : 1 }}>
                  {uploading ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <UploadCloud size={16} />}
                  {uploading ? 'Uploading…' : 'Upload & Publish'}
                </button>
                <button onClick={() => { setShowForm(false); resetForm() }} className="btn-muted" style={{ padding: '14px 20px' }}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Notes list */}
      {loading ? (
        <p style={{ marginTop: '24px', fontSize: '13px', color: '#b0a898', fontWeight: 600 }}>Loading your notes…</p>
      ) : notes.length === 0 ? (
        <div style={{ marginTop: '60px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', color: '#b0a898' }}>
          <FileText size={48} style={{ color: '#e0d9d0' }} />
          <p style={{ fontFamily: '"Playfair Display", serif', fontSize: '22px', fontWeight: 700, color: '#7a6a5a' }}>No notes published yet</p>
          <p style={{ fontSize: '14px' }}>Upload your first note to start earning!</p>
          <button onClick={() => setShowForm(true)} className="btn-primary" style={{ marginTop: '8px' }}>
            <UploadCloud size={16} /> Upload notes
          </button>
        </div>
      ) : (
        <div style={{ marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {notes.map((note, i) => (
            <article key={note.id} className="panel card-hover animate-fade-up" style={{ padding: '20px', animationDelay: `${i * 50}ms` }}>
              <div style={{ display: 'flex', gap: '16px' }}>
                {note.coverUrl ? (
                  <img src={note.coverUrl} alt="cover" style={{ height: '90px', width: '64px', flexShrink: 0, borderRadius: '10px', objectFit: 'contain', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }} />
                ) : (
                  <div style={{ height: '90px', width: '64px', flexShrink: 0, borderRadius: '10px', background: 'linear-gradient(135deg, #edf5f0, #d8ede2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <BookOpen size={20} style={{ color: '#1f3d36' }} />
                  </div>
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <span className="subject-badge" style={{ marginBottom: '6px', display: 'inline-flex' }}>
                    <FileText size={11} /> {note.subject} · Class {note.classLevel}
                  </span>
                  <h3 style={{ fontFamily: '"Playfair Display", serif', fontSize: '18px', fontWeight: 700, color: '#1a1a2e', lineHeight: 1.2 }}>{note.title}</h3>
                  <p style={{ marginTop: '4px', fontSize: '13px', color: '#b0a898' }}>{note.topic} · {note.price} · {note.pages}p</p>
                  {note.feedback && (
                    <p style={{ marginTop: '8px', display: 'flex', alignItems: 'flex-start', gap: '6px', fontSize: '13px', color: '#7a6a5a', lineHeight: 1.5 }}>
                      <MessageSquareText size={14} style={{ flexShrink: 0, marginTop: '1px', color: '#1f3d36' }} />
                      {note.feedback}
                    </p>
                  )}
                </div>
              </div>
              <div style={{ marginTop: '16px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                <Stat label="Rating"  value={note.rating || '—'} icon={<Star size={15} fill="currentColor" />} />
                <Stat label="Sold"    value={note.sold}           icon={<CheckCircle2 size={15} />} />
                <Stat label="Revenue" value={note.revenue}        icon={<WalletCards size={15} />} />
              </div>
              {note.pdfUrl && (
                <button type="button"
                  onClick={() => window.open(note.pdfUrl, '_blank', 'noopener')}
                  style={{
                    marginTop: '12px', display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600,
                    color: '#1f3d36', textDecoration: 'none', background: 'transparent', border: 'none', padding: 0, cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
                  onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
                >
                  <FilePlus2 size={13} /> View uploaded PDF
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </PageShell>
  )
})

export default SellerDashboard
