export default function Stat({ label, value, icon }) {
  return (
    <div style={{
      padding: '12px 16px', borderRadius: '12px',
      background: '#faf8f5', border: '1px solid #ede9e3',
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
    }}>
      <div style={{ color: '#1f3d36', display: 'flex', alignItems: 'center' }}>{icon}</div>
      <p style={{ fontFamily: '"Playfair Display", serif', fontSize: '18px', fontWeight: 700, color: '#1a1a2e' }}>{value}</p>
      <p style={{ fontSize: '11px', color: '#7a6a5a', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</p>
    </div>
  )
}
