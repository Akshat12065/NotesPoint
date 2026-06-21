import { memo, useCallback, useEffect, useState } from 'react'
import { ArrowLeft, Download, Loader2, ShoppingBag, Star, X, Send, ThumbsUp } from 'lucide-react'
import PageShell from '../components/PageShell'
import { getPurchases, submitReview } from '../api'

function StarPicker({ value, onChange }) {
  const [hover, setHover] = useState(0)
  return (
    <div style={{ display: 'flex', gap: '4px' }}>
      {[1, 2, 3, 4, 5].map((s) => (
        <button
          key={s}
          type="button"
          className="star-btn"
          onMouseEnter={() => setHover(s)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(s)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px' }}
        >
          <Star
            size={26}
            style={{
              color: (hover || value) >= s ? '#f59e0b' : '#e0d9d0',
              fill: (hover || value) >= s ? '#f59e0b' : 'none',
              transition: 'color 0.12s, fill 0.12s, transform 0.12s',
              transform: (hover || value) >= s ? 'scale(1.1)' : 'scale(1)',
            }}
          />
        </button>
      ))}
    </div>
  )
}

function RatingModal({ item, user, onClose, onRated }) {
  const [rating, setRating]       = useState(0)
  const [comment, setComment]     = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError]         = useState('')
  const [success, setSuccess]     = useState(false)

  const handleSubmit = async () => {
    if (!rating) { setError('Please select a star rating.'); return }
    setSubmitting(true); setError('')
    try {
      await submitReview(item.noteId, { buyerName: user.name, rating, comment })
      setSuccess(true)
      setTimeout(() => { onRated(item.id); onClose() }, 1200)
    } catch (e) {
      setError(e.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      background: 'rgba(26,26,46,0.45)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '16px', animation: 'fadeIn 0.2s ease',
    }} onClick={onClose}>
      <div
        className="panel animate-scale-in"
        style={{ width: '100%', maxWidth: '420px', padding: '28px' }}
        onClick={(e) => e.stopPropagation()}
      >
        {success ? (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div style={{
              width: 64, height: 64, borderRadius: '50%',
              background: 'linear-gradient(135deg, #edf5f0, #d8ede2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 16px',
            }}>
              <ThumbsUp size={28} style={{ color: '#1f3d36' }} />
            </div>
            <h3 style={{ fontFamily: '"Playfair Display", serif', fontSize: '22px', fontWeight: 700, color: '#1a1a2e' }}>Thank you!</h3>
            <p style={{ fontSize: '14px', color: '#7a6a5a', marginTop: '6px' }}>Your review has been submitted.</p>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '20px' }}>
              <div>
                <p className="eyebrow">Rate this note</p>
                <h3 style={{
                  fontFamily: '"Playfair Display", serif', fontSize: '20px', fontWeight: 700,
                  color: '#1a1a2e', marginTop: '4px', lineHeight: 1.2,
                }}>{item.title}</h3>
              </div>
              <button onClick={onClose} style={{ background: '#f8f5f0', border: 'none', cursor: 'pointer', borderRadius: '8px', padding: '6px', color: '#7a6a5a' }}>
                <X size={18} />
              </button>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <p style={{ fontSize: '13px', fontWeight: 700, color: '#4a3f35', marginBottom: '10px' }}>Your rating *</p>
              <StarPicker value={rating} onChange={setRating} />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <p style={{ fontSize: '13px', fontWeight: 700, color: '#4a3f35', marginBottom: '8px' }}>Comment (optional)</p>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience with these notes…"
                className="field-input"
                style={{ resize: 'none', lineHeight: 1.5 }}
              />
            </div>

            {error && <p style={{ fontSize: '13px', color: '#dc2626', fontWeight: 600, marginBottom: '12px' }}>{error}</p>}

            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={handleSubmit} disabled={submitting} className="btn-primary" style={{ flex: 1, justifyContent: 'center', padding: '12px', opacity: submitting ? 0.6 : 1 }}>
                {submitting ? <Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> : <Send size={15} />}
                {submitting ? 'Submitting…' : 'Submit Rating'}
              </button>
              <button onClick={onClose} className="btn-muted" style={{ padding: '12px 18px' }}>Cancel</button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

const BuyerCart = memo(function BuyerCart({ user, navigate }) {
  const [items, setItems]       = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState('')
  const [ratingItem, setRatingItem] = useState(null)

  useEffect(() => {
    getPurchases()
      .then(setItems)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  const backToSearch = useCallback(() => navigate('buyer'), [navigate])

  const handleRated = useCallback((purchaseId) => {
    setItems((prev) => prev.map((it) => it.id === purchaseId ? { ...it, rated: true } : it))
  }, [])

  return (
    <PageShell
      eyebrow="My purchases"
      title="Downloaded notes"
      text="All your purchased notes in one place. Rate them to help the community."
      action={
        <button onClick={backToSearch} className="btn-outline">
          <ArrowLeft size={16} />
          Back to search
        </button>
      }
    >
      {error && (
        <div style={{ marginBottom: '16px', borderRadius: '12px', border: '1px solid #fca5a5', background: '#fef2f2', padding: '12px 16px', fontSize: '14px', fontWeight: 600, color: '#dc2626' }}>
          {error}
        </div>
      )}

      {loading ? (
        <p style={{ fontSize: '13px', color: '#b0a898', fontWeight: 600 }}>Loading purchases…</p>
      ) : items.length === 0 ? (
        <div style={{ marginTop: '60px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', color: '#b0a898' }}>
          <ShoppingBag size={48} style={{ color: '#e0d9d0' }} />
          <p style={{ fontFamily: '"Playfair Display", serif', fontSize: '22px', fontWeight: 700, color: '#7a6a5a' }}>No purchases yet</p>
          <p style={{ fontSize: '14px' }}>Browse the marketplace to find notes you love.</p>
          <button onClick={backToSearch} className="btn-primary" style={{ marginTop: '8px' }}>Browse notes</button>
        </div>
      ) : (
        <div className="panel" style={{ overflow: 'hidden' }}>
          {/* Table header */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1.4fr 0.5fr 0.8fr 0.7fr 0.5fr auto auto',
            gap: '12px',
            padding: '12px 20px',
            background: '#faf8f5',
            borderBottom: '1px solid #ede9e3',
            fontSize: '11px', fontWeight: 700,
            textTransform: 'uppercase', letterSpacing: '0.07em',
            color: '#b0a898',
          }}>
            <span>Title</span>
            <span>Class</span>
            <span>Subject</span>
            <span>Date</span>
            <span>Price</span>
            <span>File</span>
            <span>Rate</span>
          </div>

          {items.map((item, i) => (
            <div
              key={item.id}
              className="animate-fade-up"
              style={{
                display: 'grid',
                gridTemplateColumns: '1.4fr 0.5fr 0.8fr 0.7fr 0.5fr auto auto',
                gap: '12px',
                padding: '14px 20px',
                borderBottom: i < items.length - 1 ? '1px solid #f5f1ec' : 'none',
                alignItems: 'center',
                animationDelay: `${i * 40}ms`,
                transition: 'background 0.15s',
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = '#fdfcfb'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
            >
              <p style={{ fontWeight: 700, fontSize: '14px', color: '#1a1a2e' }}>{item.title}</p>
              <p style={{ fontSize: '13px', color: '#7a6a5a' }}>Class {item.classLevel}</p>
              <p style={{ fontSize: '13px', color: '#7a6a5a' }}>{item.subject}</p>
              <p style={{ fontSize: '13px', color: '#7a6a5a' }}>{item.purchasedOn}</p>
              <p style={{ fontSize: '13px', fontWeight: 700, color: '#1f3d36' }}>{item.price}</p>
              <button className="btn-muted" style={{ padding: '7px 12px', fontSize: '12px' }}>
                <Download size={13} />
                Download
              </button>
              {item.rated ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 700, color: '#f59e0b' }}>
                  <Star size={13} style={{ fill: '#f59e0b' }} /> Rated
                </span>
              ) : (
                <button
                  onClick={() => setRatingItem(item)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '5px',
                    borderRadius: '8px', border: '1.5px solid #fbbf24',
                    background: '#fffbeb', padding: '7px 12px',
                    fontSize: '12px', fontWeight: 700, color: '#92400e',
                    cursor: 'pointer', transition: 'background 0.15s',
                    fontFamily: '"DM Sans", sans-serif',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#fef3c7'}
                  onMouseLeave={(e) => e.currentTarget.style.background = '#fffbeb'}
                >
                  <Star size={12} />
                  Rate
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {ratingItem && (
        <RatingModal item={ratingItem} user={user} onClose={() => setRatingItem(null)} onRated={handleRated} />
      )}
    </PageShell>
  )
})

export default BuyerCart
