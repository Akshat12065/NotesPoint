import { useCallback, useEffect, useMemo, useState } from 'react'
import { Search, ShoppingCart, Sparkles } from 'lucide-react'
import BuyerNoteCard from '../components/BuyerNoteCard'
import FormField from '../components/FormField'
import PageShell from '../components/PageShell'
import SelectField from '../components/SelectField'
import { buyNote, getNotes, getOptions } from '../api'

const DEFAULT_CLASSES = ['8', '9', '10', '11', '12']
const DEFAULT_SUBJECTS = {
  8: ['Mathematics', 'Science', 'Social Studies', 'English'],
  9: ['Mathematics', 'Physics Basics', 'Chemistry Basics', 'Biology'],
  10: ['Mathematics', 'Science', 'History', 'English Grammar'],
  11: ['Physics', 'Chemistry', 'Mathematics', 'Accountancy', 'Economics'],
  12: ['Physics', 'Chemistry', 'Biology', 'Business Studies', 'Political Science'],
}

function NoteCardSkeleton() {
  return (
    <div className="panel" style={{ overflow: 'hidden' }}>
      <div className="skeleton" style={{ height: '148px', borderRadius: '0' }} />
      <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <div className="skeleton" style={{ height: '24px', width: '90px' }} />
          <div className="skeleton" style={{ height: '24px', width: '50px' }} />
        </div>
        <div className="skeleton" style={{ height: '14px', width: '60%' }} />
        <div className="skeleton" style={{ height: '20px', width: '80%' }} />
        <div className="skeleton" style={{ height: '14px', width: '40%' }} />
        <div className="skeleton" style={{ height: '1px', width: '100%' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <div className="skeleton" style={{ height: '20px', width: '80px' }} />
          <div className="skeleton" style={{ height: '36px', width: '72px', borderRadius: '10px' }} />
        </div>
      </div>
    </div>
  )
}

export default function BuyerDashboard({ user, navigate }) {
  const [classLevel, setClassLevel] = useState('10')
  const [subject, setSubject]       = useState('Mathematics')
  const [topic, setTopic]           = useState('')
  const [options, setOptions]       = useState({ classOptions: DEFAULT_CLASSES, subjectOptions: DEFAULT_SUBJECTS })
  const [notes, setNotes]           = useState([])
  const [loading, setLoading]       = useState(false)
  const [error, setError]           = useState('')
  const [searched, setSearched]     = useState(false)

  const subjects = useMemo(() => options.subjectOptions[classLevel] || [], [options, classLevel])

  useEffect(() => { getOptions().then(setOptions).catch(() => {}) }, [])
  useEffect(() => { handleSearch() }, []) // eslint-disable-line

  const handleSearch = useCallback(async () => {
    setLoading(true); setError(''); setSearched(true)
    try {
      const data = await getNotes({ classLevel, subject, topic })
      setNotes(data)
    } catch (e) {
      setError(e.message); setNotes([])
    } finally {
      setLoading(false)
    }
  }, [classLevel, subject, topic])

  const updateClass = useCallback((val) => {
    setClassLevel(val)
    setSubject(options.subjectOptions[val]?.[0] || '')
  }, [options])

  const handleBuy = useCallback(async (noteId) => {
    const orderData = await buyNote(noteId)
    navigate('payment', orderData)
  }, [navigate])

  return (
    <PageShell
      eyebrow="Browse marketplace"
      title="Find the perfect notes"
      text="Filter by class, subject, and topic to discover top-rated study materials."
      action={
        <button onClick={() => navigate('cart')} className="btn-primary">
          <ShoppingCart size={16} />
          My Purchases
        </button>
      }
    >
      {/* Search panel */}
      <div className="panel" style={{ padding: '20px', marginBottom: '28px' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
          gap: '12px',
          alignItems: 'flex-end',
        }}>
          <SelectField label="Class"          value={classLevel} onChange={updateClass}              options={options.classOptions} />
          <SelectField label="Subject"        value={subject}    onChange={setSubject}               options={subjects} />
          <div style={{ gridColumn: 'span 2' }}>
            <FormField label="Topic / keyword" placeholder="e.g. Electrostatics, Quadratic…"
              value={topic} onChange={(e) => setTopic(e.target.value)} />
          </div>
          <button
            onClick={handleSearch}
            className="btn-primary"
            style={{ height: '46px', justifyContent: 'center', fontSize: '14px' }}
          >
            <Search size={16} />
            Search
          </button>
        </div>
      </div>

      {error && (
        <div style={{
          marginBottom: '16px',
          borderRadius: '12px', border: '1px solid #fca5a5',
          background: '#fef2f2', padding: '12px 16px',
          fontSize: '14px', fontWeight: 600, color: '#dc2626',
        }}>{error}</div>
      )}

      {loading ? (
        <>
          <p style={{ fontSize: '13px', color: '#b0a898', marginBottom: '16px', fontWeight: 600 }}>Searching notes…</p>
          <div style={{ display: 'grid', gap: '20px', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
            {[1, 2, 3].map((i) => <NoteCardSkeleton key={i} />)}
          </div>
        </>
      ) : (
        <>
          {searched && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              {notes.length > 0
                ? <><Sparkles size={15} style={{ color: '#1f3d36' }} /><p style={{ fontSize: '13px', color: '#7a6a5a', fontWeight: 600 }}>{notes.length} note{notes.length !== 1 ? 's' : ''} found</p></>
                : <p style={{ fontSize: '13px', color: '#b0a898', fontWeight: 600 }}>No notes found. Try a different search.</p>
              }
            </div>
          )}
          <div className="stagger-children" style={{ display: 'grid', gap: '20px', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
            {notes.map((note) => (
              <BuyerNoteCard key={note.id} note={note} onBuy={handleBuy} user={user} />
            ))}
          </div>
          {notes.length === 0 && searched && !loading && (
            <div style={{ marginTop: '60px', textAlign: 'center', color: '#b0a898' }}>
              <Search size={48} style={{ margin: '0 auto 16px', color: '#e0d9d0' }} />
              <p style={{ fontFamily: '"Playfair Display", serif', fontSize: '20px', color: '#7a6a5a', fontWeight: 700 }}>No notes found</p>
              <p style={{ fontSize: '14px', marginTop: '6px' }}>Try browsing different class or subject combinations.</p>
            </div>
          )}
        </>
      )}
    </PageShell>
  )
}
