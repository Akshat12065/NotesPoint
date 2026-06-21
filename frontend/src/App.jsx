import { useCallback, useEffect, useMemo, useState } from 'react'
import AppHeader from './components/AppHeader'
import AppFooter from './components/AppFooter'
import AuthPage from './pages/AuthPage'
import BuyerDashboard from './pages/BuyerDashboard'
import BuyerCart from './pages/BuyerCart'
import SellerDashboard from './pages/SellerDashboard'
import PaymentPage from './pages/PaymentPage'
import { getCurrentUser, logoutUser } from './api'

const getStoredUser = () => {
  if (typeof window === 'undefined') return null
  try {
    return JSON.parse(localStorage.getItem('notespointUser') || 'null')
  } catch {
    return null
  }
}

export default function App() {
  const [user, setUser]           = useState(getStoredUser)
  const [page, setPage]           = useState(() => {
    const stored = getStoredUser()
    return stored ? stored.role : 'auth'
  })
  const [role, setRole]           = useState(user ? user.role : 'buyer')
  const [orderData, setOrderData] = useState(null)
  const [sessionChecked, setSessionChecked] = useState(false)

  useEffect(() => {
    if (user) {
      setRole(user.role)
      setPage(user.role)
    }
  }, [user])

  useEffect(() => {
    if (!user) {
      setSessionChecked(true)
      return
    }

    getCurrentUser()
      .then((current) => {
        setUser(current)
        setRole(current.role)
        setPage(current.role)
        localStorage.setItem('notespointUser', JSON.stringify(current))
      })
      .catch(() => {
        setUser(null)
        setPage('auth')
        setRole('buyer')
        localStorage.removeItem('notespointUser')
      })
      .finally(() => setSessionChecked(true))
  }, [])

  const navigate = useCallback((next, data = null) => {
    if (next === 'payment' && data) setOrderData(data)
    setPage(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const login = useCallback((u) => {
    setRole(u.role)
    setUser(u)
    setPage(u.role === 'seller' ? 'seller' : 'buyer')
    localStorage.setItem('notespointUser', JSON.stringify(u))
  }, [])

  const logout = useCallback(() => {
    logoutUser().catch(() => {})
    setUser(null)
    setPage('auth')
    setRole('buyer')
    setOrderData(null)
    localStorage.removeItem('notespointUser')
    // Note: auth token is stored as an httpOnly cookie (cleared server-side via /api/auth/logout)
  }, [])

  const activePage = useMemo(() => {
    if (!user || page === 'auth') return <AuthPage role={role} setRole={setRole} onLogin={login} />
    if (page === 'buyer'   && user.role === 'buyer')  return <BuyerDashboard user={user} navigate={navigate} />
    if (page === 'cart'    && user.role === 'buyer')  return <BuyerCart       user={user} navigate={navigate} />
    if (page === 'payment' && user.role === 'buyer')  return <PaymentPage     user={user} orderData={orderData} navigate={navigate} />
    if (page === 'seller'  && user.role === 'seller') return <SellerDashboard user={user} />
    return <AuthPage role={role} setRole={setRole} onLogin={login} />
  }, [login, navigate, page, role, user, orderData])

  if (user && !sessionChecked) {
    return null
  }

  return (
    <div style={{ minHeight: '100vh', background: '#faf9f7', color: '#1a1a2e' }}>
      <AppHeader user={user} navigate={navigate} logout={logout} />
      <main>{activePage}</main>
      <AppFooter />
    </div>
  )
}
