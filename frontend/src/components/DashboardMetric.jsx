export default function DashboardMetric({ icon, label, value }) {
  return (
    <div className="panel animate-fade-up" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
      <div style={{
        width: 48, height: 48, borderRadius: 14,
        background: 'linear-gradient(135deg, #edf5f0, #d8ede2)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: '#1f3d36', flexShrink: 0,
      }}>
        {icon}
      </div>
      <div>
        <p style={{ fontSize: '13px', color: '#7a6a5a', fontWeight: 600, marginBottom: '4px' }}>{label}</p>
        <p style={{ fontFamily: '"Playfair Display", serif', fontSize: '26px', fontWeight: 700, color: '#1a1a2e', lineHeight: 1 }}>{value}</p>
      </div>
    </div>
  )
}
