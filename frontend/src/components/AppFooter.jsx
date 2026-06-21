import { BookOpen, Heart } from 'lucide-react'

export default function AppFooter() {
  return (
    <footer style={{
      marginTop: '80px',
      borderTop: '1px solid #ede9e3',
      background: '#ffffff',
      padding: '40px 24px',
    }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            width: 28, height: 28, borderRadius: 8,
            background: 'linear-gradient(135deg, #1f3d36, #2d5548)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <BookOpen size={14} color="#fff" />
          </div>
          <span style={{ fontFamily: '"Playfair Display", serif', fontWeight: 700, color: '#1a1a2e', fontSize: '15px' }}>NotesPoint</span>
        </div>
        <p style={{ fontSize: '13px', color: '#b0a898', display: 'flex', alignItems: 'center', gap: '5px' }}>
          Made with <Heart size={13} fill="#e26060" color="#e26060" /> for students · © 2026 NotesPoint
        </p>
      </div>
    </footer>
  )
}
