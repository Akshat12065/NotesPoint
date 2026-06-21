import { memo, useCallback, useState } from 'react'
import { ArrowRight, BriefcaseBusiness, GraduationCap, UserRound, Star, BookOpen, TrendingUp } from 'lucide-react'
import FormField from '../components/FormField'
import RoleButton from '../components/RoleButton'
import { loginUser, registerUser } from '../api'

const heroImage = 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=1400&q=80'

const FEATURES = [
  { icon: <Star size={16} fill="currentColor" />, text: 'Top-rated notes by expert students' },
  { icon: <BookOpen size={16} />, text: 'Class 8–12, all subjects covered' },
  { icon: <TrendingUp size={16} />, text: 'Sellers earn from every purchase' },
]

const AuthPage = memo(function AuthPage({ role, setRole, onLogin }) {
  const [formData, setFormData] = useState({ email: 'buyer@notespoint.com', password: 'Buyer@Notes2026' })
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)

  const selectBuyer = useCallback(() => {
    setRole('buyer')
    setFormData({ email: 'buyer@notespoint.com', password: 'Buyer@Notes2026' })
    setError('')
  }, [setRole])

  const selectSeller = useCallback(() => {
    setRole('seller')
    setFormData({ email: 'seller@notespoint.com', password: 'Seller@Notes2026' })
    setError('')
  }, [setRole])

  const updateField = useCallback((e) => {
    const { name, value } = e.target
    setFormData((c) => ({ ...c, [name]: value }))
  }, [])

  const submit = useCallback(async (mode) => {
    setError('')
    if (!formData.email || !formData.password) { setError('Please enter both email and password.'); return }
    setLoading(true)
    try {
      const user = mode === 'register'
        ? await registerUser({ ...formData, role })
        : await loginUser({ ...formData, role })
      onLogin(user)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [formData, onLogin, role])

  return (
    <section style={{ position: 'relative', minHeight: 'calc(100vh - 64px)', overflow: 'hidden' }}>
      {/* Hero bg */}
      <img src={heroImage} alt="" style={{ position: 'absolute', inset: 0, zIndex: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
      <div style={{ position: 'absolute', inset: 0, zIndex: 1, background: 'linear-gradient(105deg, rgba(10,24,20,0.85) 0%, rgba(31,61,54,0.6) 55%, rgba(10,24,20,0.3) 100%)' }} />

      <div style={{
        position: 'relative', zIndex: 2,
        maxWidth: '1280px', margin: '0 auto',
        padding: '40px 24px',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '48px',
        minHeight: 'calc(100vh - 64px)',
        alignItems: 'center',
      }}>
        {/* Hero text */}
        <div className="animate-fade-up" style={{ maxWidth: '520px' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            borderRadius: '999px', border: '1px solid rgba(255,255,255,0.2)',
            background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(8px)',
            padding: '8px 16px', marginBottom: '24px',
          }}>
            <GraduationCap size={15} color="rgba(255,255,255,0.9)" />
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'rgba(255,255,255,0.9)' }}>Premium notes marketplace for students</span>
          </div>

          <h1 style={{
            fontFamily: '"Playfair Display", serif',
            fontSize: 'clamp(36px, 6vw, 60px)', fontWeight: 800,
            color: '#fff', lineHeight: 1.05, letterSpacing: '-0.03em',
          }}>
            Turn knowledge<br />
            <span style={{ color: '#6ee3a5' }}>into value.</span>
          </h1>

          <p style={{ marginTop: '20px', fontSize: '17px', color: 'rgba(255,255,255,0.75)', lineHeight: 1.65, maxWidth: '400px' }}>
            Buy top-rated revision notes from expert sellers, or upload your own and earn from every sale.
          </p>

          <div style={{ marginTop: '32px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {FEATURES.map((f, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{
                  width: 28, height: 28, borderRadius: 8,
                  background: 'rgba(110,227,165,0.18)', border: '1px solid rgba(110,227,165,0.35)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#6ee3a5', flexShrink: 0,
                }}>{f.icon}</div>
                <span style={{ fontSize: '14px', color: 'rgba(255,255,255,0.8)' }}>{f.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Auth card */}
        <div className="animate-fade-up" style={{ animationDelay: '80ms' }}>
          <div style={{
            background: 'rgba(255,255,255,0.97)',
            borderRadius: '20px', padding: '32px',
            boxShadow: '0 24px 64px rgba(0,0,0,0.25)',
            border: '1px solid rgba(255,255,255,0.5)',
            backdropFilter: 'blur(16px)',
          }}>
            <p className="eyebrow">Get started</p>
            <h2 style={{
              marginTop: '6px', fontFamily: '"Playfair Display", serif',
              fontSize: '26px', fontWeight: 800, color: '#1a1a2e', letterSpacing: '-0.03em',
            }}>Choose your account type</h2>

            <div style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <RoleButton active={role === 'buyer'}  icon={<UserRound size={18} />}         title="Buyer"  text="Find & buy notes" onClick={selectBuyer} />
              <RoleButton active={role === 'seller'} icon={<BriefcaseBusiness size={18} />} title="Seller" text="Upload & earn"     onClick={selectSeller} />
            </div>

            <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <FormField label="Email address" name="email"    placeholder="you@example.com"   value={formData.email}    onChange={updateField} />
              <FormField label="Password"      name="password" type="password" placeholder="Enter your password" value={formData.password} onChange={updateField} />

              {error && (
                <div style={{ borderRadius: '10px', border: '1px solid #fca5a5', background: '#fef2f2', padding: '10px 14px', fontSize: '13px', fontWeight: 600, color: '#dc2626' }}>
                  {error}
                </div>
              )}

              <button disabled={loading} onClick={() => submit('login')} className="btn-primary" style={{ justifyContent: 'center', padding: '14px', fontSize: '15px', opacity: loading ? 0.6 : 1 }}>
                {loading ? 'Please wait…' : `Sign in as ${role}`}
                <ArrowRight size={16} />
              </button>

              <button disabled={loading} onClick={() => submit('register')} className="btn-muted" style={{ justifyContent: 'center', padding: '12px', opacity: loading ? 0.6 : 1 }}>
                Create {role} account
              </button>

              <p style={{ textAlign: 'center', fontSize: '11px', color: '#b0a898', lineHeight: 1.6 }}>
                Demo: buyer@notespoint.com / Buyer@Notes2026
                <br />seller@notespoint.com / Seller@Notes2026
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
})

export default AuthPage
