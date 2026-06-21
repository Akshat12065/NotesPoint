export default function RoleButton({ active, icon, title, text, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        display: 'flex', flexDirection: 'column', alignItems: 'flex-start',
        gap: '6px', padding: '16px', borderRadius: '14px',
        border: active ? '2px solid #1f3d36' : '2px solid #e8e2da',
        background: active ? 'linear-gradient(135deg, #edf5f0, #e0f0e8)' : '#fdfcfb',
        cursor: 'pointer', width: '100%',
        transition: 'all 0.18s ease',
        boxShadow: active ? '0 2px 12px rgba(31,61,54,0.12)' : 'none',
      }}
    >
      <div style={{
        width: 36, height: 36, borderRadius: 10,
        background: active ? '#1f3d36' : '#f0ebe4',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: active ? '#fff' : '#7a6a5a',
        transition: 'all 0.18s ease',
      }}>
        {icon}
      </div>
      <div style={{ textAlign: 'left' }}>
        <p style={{ fontWeight: 700, fontSize: '14px', color: active ? '#1f3d36' : '#3d4f62', fontFamily: '"DM Sans", sans-serif' }}>{title}</p>
        <p style={{ fontSize: '12px', color: '#7a6a5a', marginTop: '1px' }}>{text}</p>
      </div>
    </button>
  )
}
