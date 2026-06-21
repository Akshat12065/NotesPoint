import { BookOpen, FileText, Loader2, MessageSquare, ShoppingCart, Star, X, ThumbsUp, Send, ChevronDown } from 'lucide-react'
import { useState, useEffect } from 'react'
import { getNoteReviews, submitReview } from '../api'

/* ── Star picker ──────────────────────────────────────────── */
function StarPicker({ value, onChange, size = 26 }) {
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
            size={size}
            style={{
              color: (hover || value) >= s ? '#f59e0b' : '#e0d9d0',
              fill: (hover || value) >= s ? '#f59e0b' : 'none',
              transition: 'color 0.12s, fill 0.12s',
            }}
          />
        </button>
      ))}
    </div>
  )
}

/* ── Rating distribution bar ─────────────────────────────── */
function RatingBars({ reviews }) {
  const counts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
  }))
  const total = reviews.length
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {counts.map(({ star, count }) => (
        <div key={star} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: '#7a6a5a', width: '12px', textAlign: 'right' }}>{star}</span>
          <Star size={11} style={{ color: '#f59e0b', fill: '#f59e0b', flexShrink: 0 }} />
          <div className="rating-bar-bg" style={{ flex: 1 }}>
            <div
              className="rating-bar-fill"
              style={{ width: total > 0 ? `${(count / total) * 100}%` : '0%' }}
            />
          </div>
          <span style={{ fontSize: '12px', color: '#b0a898', width: '20px' }}>{count}</span>
        </div>
      ))}
    </div>
  )
}

/* ── Individual review card ──────────────────────────────── */
function ReviewCard({ review, index }) {
  return (
    <div className="review-card" style={{ animationDelay: `${index * 50}ms` }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '6px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: 34, height: 34, borderRadius: '50%',
            background: `hsl(${(review.buyerName?.charCodeAt(0) || 65) * 7 % 360}, 45%, 60%)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '14px', fontWeight: 700, color: '#fff', flexShrink: 0,
          }}>
            {(review.buyerName || 'A').charAt(0).toUpperCase()}
          </div>
          <div>
            <p style={{ fontWeight: 700, fontSize: '13px', color: '#1a1a2e' }}>{review.buyerName}</p>
            <p style={{ fontSize: '11px', color: '#b0a898', marginTop: '1px' }}>
              {new Date(review.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '2px' }}>
          {[1, 2, 3, 4, 5].map((s) => (
            <Star key={s} size={12}
              style={{ color: review.rating >= s ? '#f59e0b' : '#e0d9d0', fill: review.rating >= s ? '#f59e0b' : 'none' }}
            />
          ))}
        </div>
      </div>
      {review.comment && (
        <p style={{ fontSize: '13px', color: '#4a3f35', lineHeight: 1.6, marginTop: '8px' }}>
          "{review.comment}"
        </p>
      )}
    </div>
  )
}

/* ── Write a review inline form ──────────────────────────── */
function WriteReviewForm({ noteId, user, onSubmitted }) {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  if (!user) return null

  const handleSubmit = async () => {
    if (!rating) { setError('Please select a star rating.'); return }
    setSubmitting(true); setError('')
    try {
      const newReview = await submitReview(noteId, {
        buyerName: user.name,
        rating,
        comment,
      })
      setSuccess(true)
      setRating(0); setComment('')
      onSubmitted(newReview)
    } catch (e) {
      setError(e.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (success) {
    return (
      <div style={{
        background: 'linear-gradient(135deg, #edf5f0, #e0f0e8)',
        border: '1px solid #c5ddd1',
        borderRadius: '12px', padding: '14px 16px',
        display: 'flex', alignItems: 'center', gap: '10px',
        animation: 'fadeIn 0.3s ease',
      }}>
        <ThumbsUp size={18} style={{ color: '#1f3d36' }} />
        <p style={{ fontSize: '13px', fontWeight: 600, color: '#1f3d36' }}>Thanks for your review!</p>
      </div>
    )
  }

  return (
    <div style={{ borderTop: '1px solid #ede9e3', paddingTop: '16px', marginTop: '4px' }}>
      <p style={{ fontSize: '13px', fontWeight: 700, color: '#4a3f35', marginBottom: '10px' }}>Write a review</p>
      <StarPicker value={rating} onChange={setRating} size={22} />
      <textarea
        rows={2}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Share your experience (optional)…"
        style={{
          marginTop: '10px', width: '100%', resize: 'none',
          borderRadius: '10px', border: '1.5px solid #e0d9d0',
          background: '#fdfcfb', padding: '10px 14px',
          fontSize: '13px', color: '#1a1a2e', outline: 'none',
          fontFamily: '"DM Sans", sans-serif', lineHeight: 1.5,
          transition: 'border-color 0.18s, box-shadow 0.18s',
        }}
        onFocus={(e) => { e.target.style.borderColor = '#1f3d36'; e.target.style.boxShadow = '0 0 0 3px rgba(31,61,54,0.08)' }}
        onBlur={(e) => { e.target.style.borderColor = '#e0d9d0'; e.target.style.boxShadow = 'none' }}
      />
      {error && <p style={{ fontSize: '12px', color: '#dc2626', marginTop: '6px', fontWeight: 600 }}>{error}</p>}
      <button
        onClick={handleSubmit}
        disabled={submitting}
        className="btn-primary"
        style={{ marginTop: '10px', padding: '8px 16px', fontSize: '13px', opacity: submitting ? 0.6 : 1 }}
      >
        {submitting ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Send size={14} />}
        {submitting ? 'Posting…' : 'Post Review'}
      </button>
    </div>
  )
}

/* ── Reviews panel (expanded inline in card) ─────────────── */
function ReviewsPanel({ noteId, noteTitle, user, onClose }) {
  const [reviews, setReviews] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getNoteReviews(noteId)
      .then(setReviews)
      .catch(() => setReviews([]))
      .finally(() => setLoading(false))
  }, [noteId])

  const avgRating = reviews?.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : null

  const handleNewReview = (newReview) => {
    setReviews((prev) => [newReview, ...(prev || [])])
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      background: 'rgba(26,26,46,0.45)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '16px',
      animation: 'fadeIn 0.2s ease',
    }}
      onClick={onClose}
    >
      <div
        className="panel animate-scale-in"
        style={{ width: '100%', maxWidth: '480px', padding: '0', overflow: 'hidden', maxHeight: '88vh', display: 'flex', flexDirection: 'column' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{
          padding: '20px 24px 16px',
          borderBottom: '1px solid #ede9e3',
          display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px',
        }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p className="eyebrow">Reviews</p>
            <h3 style={{
              fontFamily: '"Playfair Display", serif', fontSize: '20px', fontWeight: 700,
              color: '#1a1a2e', marginTop: '4px', lineHeight: 1.2,
            }}>{noteTitle}</h3>
          </div>
          <button
            onClick={onClose}
            style={{
              background: '#f8f5f0', border: 'none', cursor: 'pointer',
              borderRadius: '8px', padding: '6px', color: '#7a6a5a',
              transition: 'background 0.15s',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Summary row */}
        {!loading && reviews?.length > 0 && (
          <div style={{
            padding: '16px 24px',
            borderBottom: '1px solid #ede9e3',
            display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px',
            background: '#faf8f5',
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
              <p style={{ fontFamily: '"Playfair Display", serif', fontSize: '40px', fontWeight: 800, color: '#1a1a2e', lineHeight: 1 }}>{avgRating}</p>
              <div style={{ display: 'flex', gap: '3px' }}>
                {[1,2,3,4,5].map((s) => (
                  <Star key={s} size={14} style={{ color: parseFloat(avgRating) >= s ? '#f59e0b' : '#e0d9d0', fill: parseFloat(avgRating) >= s ? '#f59e0b' : 'none' }} />
                ))}
              </div>
              <p style={{ fontSize: '12px', color: '#7a6a5a' }}>{reviews.length} review{reviews.length !== 1 ? 's' : ''}</p>
            </div>
            <RatingBars reviews={reviews} />
          </div>
        )}

        {/* Review list */}
        <div style={{ overflowY: 'auto', flex: 1, padding: '16px 24px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '32px 0' }}>
              <Loader2 size={22} style={{ color: '#1f3d36', animation: 'spin 1s linear infinite' }} />
            </div>
          ) : reviews?.length === 0 ? (
            <div style={{ padding: '40px 0', textAlign: 'center', color: '#b0a898' }}>
              <MessageSquare size={36} style={{ margin: '0 auto 12px', color: '#e0d9d0' }} />
              <p style={{ fontWeight: 700, color: '#7a6a5a', fontSize: '15px' }}>No reviews yet</p>
              <p style={{ fontSize: '13px', marginTop: '4px' }}>Be the first to share your thoughts!</p>
            </div>
          ) : (
            reviews.map((r, i) => <ReviewCard key={r.id || i} review={r} index={i} />)
          )}
        </div>

        {/* Write review */}
        <div style={{ padding: '0 24px 20px' }}>
          <WriteReviewForm noteId={noteId} user={user} onSubmitted={handleNewReview} />
        </div>
      </div>
    </div>
  )
}

/* ── Main card ───────────────────────────────────────────── */
export default function BuyerNoteCard({ note, onBuy, user }) {
  const [buying, setBuying] = useState(false)
  const [bought, setBought] = useState(false)
  const [err, setErr] = useState('')
  const [showReviews, setShowReviews] = useState(false)

  const handleBuy = async () => {
    if (buying || bought) return
    setBuying(true); setErr('')
    try {
      await onBuy(note.id)
      setBought(true)
    } catch (e) {
      setErr(e.message)
    } finally {
      setBuying(false)
    }
  }

  return (
    <>
      <article className="panel card-hover animate-fade-up" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        {/* Cover */}
        {note.coverUrl ? (
          <div style={{ height: '148px', overflow: 'hidden', background: '#edf5f0' }}>
            <img src={note.coverUrl} alt="cover" style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
          </div>
        ) : (
          <div style={{
            height: '148px', display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'linear-gradient(135deg, #edf5f0 0%, #d8ede2 50%, #e8f4ec 100%)',
            position: 'relative', overflow: 'hidden',
          }}>
            {/* Decorative circles */}
            <div style={{ position: 'absolute', width: 100, height: 100, borderRadius: '50%', background: 'rgba(31,61,54,0.06)', top: -20, right: -20 }} />
            <div style={{ position: 'absolute', width: 60, height: 60, borderRadius: '50%', background: 'rgba(31,61,54,0.05)', bottom: 10, left: 20 }} />
            <FileText size={40} style={{ color: '#1f3d36', opacity: 0.35, position: 'relative', zIndex: 1 }} />
          </div>
        )}

        <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px', flex: 1 }}>
          {/* Subject + price */}
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
            <span className="subject-badge">
              <FileText size={11} />
              {note.subject}
            </span>
            <span style={{
              fontFamily: '"Playfair Display", serif',
              fontSize: '17px', fontWeight: 700, color: '#1f3d36',
              whiteSpace: 'nowrap',
            }}>{note.price}</span>
          </div>

          {/* Title */}
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: '12px', color: '#b0a898', marginBottom: '4px' }}>Class {note.classLevel} · {note.topic}</p>
            <h3 style={{
              fontFamily: '"Playfair Display", serif',
              fontSize: '18px', fontWeight: 700, lineHeight: 1.25, color: '#1a1a2e',
            }}>{note.title}</h3>
            <p style={{ marginTop: '5px', fontSize: '13px', color: '#7a6a5a' }}>by {note.author}</p>
          </div>

          {/* Bottom row */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            borderTop: '1px solid #f0ebe4', paddingTop: '14px',
          }}>
            <div style={{ display: 'flex', gap: '14px', fontSize: '13px', color: '#7a6a5a', alignItems: 'center' }}>
              {/* Rating */}
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Star size={13} style={{ color: '#f59e0b', fill: '#f59e0b' }} />
                <span style={{ fontWeight: 600, color: '#1a1a2e' }}>{note.rating > 0 ? note.rating.toFixed(1) : '—'}</span>
              </span>
              {/* Pages */}
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <BookOpen size={13} />
                {note.pages}p
              </span>
              {/* Reviews button */}
              <button
                onClick={() => setShowReviews(true)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '4px',
                  background: 'none', border: 'none', cursor: 'pointer',
                  fontSize: '13px', color: '#7a6a5a', padding: '2px 6px',
                  borderRadius: '6px', transition: 'background 0.15s, color 0.15s',
                  fontFamily: '"DM Sans", sans-serif',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = '#f0ebe4'; e.currentTarget.style.color = '#1f3d36' }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#7a6a5a' }}
              >
                <MessageSquare size={13} />
                <span style={{ fontWeight: 600 }}>{note.reviewCount || 0}</span>
                <ChevronDown size={11} />
              </button>
            </div>

            {/* Buy / Purchased */}
            {bought ? (
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#1f3d36', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <span style={{ fontSize: '15px' }}>✓</span> Purchased
              </span>
            ) : (
              <button
                onClick={handleBuy}
                disabled={buying}
                className="btn-primary"
                style={{ padding: '8px 16px', fontSize: '13px', opacity: buying ? 0.6 : 1 }}
              >
                {buying ? <Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> : <ShoppingCart size={13} />}
                {buying ? 'Buying…' : 'Buy'}
              </button>
            )}
          </div>

          {err && <p style={{ fontSize: '12px', fontWeight: 600, color: '#dc2626' }}>{err}</p>}
        </div>
      </article>

      {showReviews && (
        <ReviewsPanel
          noteId={note.id}
          noteTitle={note.title}
          user={user}
          onClose={() => setShowReviews(false)}
        />
      )}
    </>
  )
}
