import { BookOpen, LogOut, ShoppingCart, BarChart3 } from 'lucide-react'

export default function AppHeader({ user, navigate, logout }) {
  return (
    <header style={{
      position: 'sticky', top: 0, zIndex: 50,
      borderBottom: '1px solid #ede9e3',
      background: 'rgba(250,249,247,0.92)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
    }}>
      <div style={{
        maxWidth: '1280px', margin: '0 auto',
        padding: '0 24px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        height: '64px',
      }}>
        <button
          onClick={() => navigate(user ? (user.role === 'seller' ? 'seller' : 'buyer') : 'auth')}
          style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
        >
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg, #1f3d36, #2d5548)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(31,61,54,0.3)',
          }}>
            <BookOpen size={18} color="#fff" />
          </div>
          <span style={{
            fontFamily: '"Playfair Display", serif',
            fontSize: '20px', fontWeight: 700,
            color: '#1a1a2e', letterSpacing: '-0.03em',
          }}>
            NotesPoint
          </span>
        </button>

        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '14px', color: '#7a6a5a', display: 'none' }}
              className="sm-show">
              Hello, <strong style={{ color: '#1a1a2e' }}>{user.name}</strong>
            </span>

            {user.role === 'buyer' && (
              <button onClick={() => navigate('cart')} className="btn-muted" style={{ padding: '8px 16px', fontSize: '13px' }}>
                <ShoppingCart size={15} />
                <span>My Purchases</span>
              </button>
            )}

            {user.role === 'seller' && (
              <button onClick={() => navigate('seller')} className="btn-muted" style={{ padding: '8px 16px', fontSize: '13px' }}>
                <BarChart3 size={15} />
                <span>Dashboard</span>
              </button>
            )}

            <button onClick={logout} className="btn-outline" style={{ padding: '8px 16px', fontSize: '13px' }}>
              <LogOut size={15} />
              <span>Logout</span>
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
