export default function PageShell({ eyebrow, title, text, action, children }) {
  return (
    <section style={{ maxWidth: '1280px', margin: '0 auto', padding: '48px 24px' }}>
      <div style={{
        display: 'flex', flexWrap: 'wrap',
        alignItems: 'flex-start', justifyContent: 'space-between',
        gap: '16px', marginBottom: '36px',
      }} className="animate-fade-up">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h1 style={{
            marginTop: '6px',
            fontFamily: '"Playfair Display", serif',
            fontSize: 'clamp(26px, 4vw, 36px)',
            fontWeight: 800,
            color: '#1a1a2e',
            letterSpacing: '-0.03em',
            lineHeight: 1.1,
          }}>{title}</h1>
          {text && <p style={{ marginTop: '8px', color: '#7a6a5a', fontSize: '15px', maxWidth: '520px', lineHeight: 1.6 }}>{text}</p>}
        </div>
        {action && <div style={{ marginTop: '4px' }}>{action}</div>}
      </div>
      {children}
    </section>
  )
}
