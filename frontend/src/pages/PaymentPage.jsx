import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, CheckCircle2, CreditCard, Loader2, ShieldCheck, XCircle, Smartphone, Globe } from 'lucide-react'
import PageShell from '../components/PageShell'
import { verifyPayment } from '../api'

export default function PaymentPage({ user, orderData, navigate }) {
  const [status, setStatus]   = useState('pending')
  const [message, setMessage] = useState('')
  const scriptLoaded          = useRef(false)

  useEffect(() => {
    if (scriptLoaded.current) return
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    document.body.appendChild(script)
    scriptLoaded.current = true
  }, [])

  const handlePayment = useCallback(() => {
    if (!orderData) return
    const { razorpayOrderId, razorpayKeyId, amount, currency, noteName, id: purchaseId } = orderData
    if (!window.Razorpay) { setMessage('Razorpay SDK not loaded.'); setStatus('failed'); return }
    setStatus('processing')
    const options = {
      key: razorpayKeyId || 'rzp_test_placeholder',
      amount, currency: currency || 'INR',
      name: 'NotesPoint', description: `Purchase: ${noteName}`,
      order_id: razorpayOrderId,
      prefill: { name: user.name, email: user.email },
      theme: { color: '#1f3d36' },
      handler: async (response) => {
        try {
          await verifyPayment({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            purchaseId,
          })
          setStatus('success')
          setMessage('Payment successful! Your notes are now available in My Purchases.')
        } catch (err) {
          setStatus('failed')
          setMessage(err.message || 'Payment verification failed.')
        }
      },
      modal: { ondismiss: () => { if (status === 'processing') setStatus('pending') } },
    }
    const rzp = new window.Razorpay(options)
    rzp.on('payment.failed', (resp) => { setStatus('failed'); setMessage(resp.error?.description || 'Payment failed.') })
    rzp.open()
  }, [orderData, user, status])

  if (!orderData) {
    return (
      <PageShell eyebrow="Payment" title="No order found" text="Please go back and try purchasing again.">
        <button onClick={() => navigate('buyer')} className="btn-primary"><ArrowLeft size={16} /> Back to marketplace</button>
      </PageShell>
    )
  }

  const priceDisplay = `Rs ${Math.round(orderData.amount / 100).toLocaleString('en-IN')}`

  return (
    <PageShell
      eyebrow="Checkout"
      title="Complete your purchase"
      text="Secure payment powered by Razorpay."
      action={
        <button onClick={() => navigate('buyer')} className="btn-outline"><ArrowLeft size={16} /> Back</button>
      }
    >
      <div style={{ maxWidth: '480px', margin: '0 auto' }}>
        {/* Order summary */}
        <div className="panel" style={{ padding: '24px', marginBottom: '20px' }}>
          <p className="eyebrow" style={{ marginBottom: '16px' }}>Order Summary</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[
              { label: 'Item', value: orderData.noteName },
              { label: 'Class', value: `Class ${orderData.classLevel}` },
              { label: 'Subject', value: orderData.subject },
            ].map(({ label, value }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                <span style={{ color: '#7a6a5a' }}>{label}</span>
                <span style={{ fontWeight: 600, color: '#1a1a2e', textAlign: 'right', maxWidth: '240px' }}>{value}</span>
              </div>
            ))}
            <div style={{ borderTop: '1px solid #ede9e3', paddingTop: '12px', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontWeight: 700, color: '#1a1a2e', fontSize: '15px' }}>Total</span>
              <span style={{ fontFamily: '"Playfair Display", serif', fontSize: '22px', fontWeight: 700, color: '#1f3d36' }}>{priceDisplay}</span>
            </div>
          </div>
        </div>

        {/* Success */}
        {status === 'success' && (
          <div className="panel animate-scale-in" style={{ padding: '40px 24px', textAlign: 'center' }}>
            <div style={{
              width: 72, height: 72, borderRadius: '50%',
              background: 'linear-gradient(135deg, #edf5f0, #d8ede2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 20px',
            }}>
              <CheckCircle2 size={36} style={{ color: '#1f3d36' }} />
            </div>
            <h3 style={{ fontFamily: '"Playfair Display", serif', fontSize: '26px', fontWeight: 700, color: '#1a1a2e' }}>Payment Successful!</h3>
            <p style={{ color: '#7a6a5a', fontSize: '14px', marginTop: '8px', lineHeight: 1.6 }}>{message}</p>
            <div style={{ display: 'flex', gap: '12px', marginTop: '24px', justifyContent: 'center' }}>
              <button onClick={() => navigate('cart')} className="btn-primary">View My Purchases</button>
              <button onClick={() => navigate('buyer')} className="btn-outline">Browse More</button>
            </div>
          </div>
        )}

        {/* Failed */}
        {status === 'failed' && (
          <div className="panel animate-scale-in" style={{ padding: '40px 24px', textAlign: 'center' }}>
            <div style={{
              width: 72, height: 72, borderRadius: '50%',
              background: '#fef2f2',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 20px',
            }}>
              <XCircle size={36} style={{ color: '#dc2626' }} />
            </div>
            <h3 style={{ fontFamily: '"Playfair Display", serif', fontSize: '26px', fontWeight: 700, color: '#1a1a2e' }}>Payment Failed</h3>
            <p style={{ color: '#7a6a5a', fontSize: '14px', marginTop: '8px' }}>{message || 'Something went wrong. Please try again.'}</p>
            <button onClick={() => setStatus('pending')} className="btn-primary" style={{ marginTop: '20px' }}>Try Again</button>
          </div>
        )}

        {/* Pay button */}
        {(status === 'pending' || status === 'processing') && (
          <div className="panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Security notice */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: '12px',
              background: 'linear-gradient(135deg, #edf5f0, #e0f0e8)',
              border: '1px solid #c5ddd1', borderRadius: '12px', padding: '14px 16px',
            }}>
              <ShieldCheck size={20} style={{ color: '#1f3d36', flexShrink: 0 }} />
              <p style={{ fontSize: '13px', color: '#3a5a50', lineHeight: 1.5 }}>
                Your payment is secured by Razorpay. We never store your card details.
              </p>
            </div>

            {/* Payment methods */}
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
              {[
                { icon: <Smartphone size={14} />, label: 'UPI' },
                { icon: <CreditCard size={14} />, label: 'Cards' },
                { icon: <Globe size={14} />, label: 'Net Banking' },
              ].map(({ icon, label }) => (
                <div key={label} style={{
                  display: 'flex', alignItems: 'center', gap: '5px',
                  fontSize: '12px', fontWeight: 600, color: '#7a6a5a',
                  background: '#faf8f5', border: '1px solid #ede9e3',
                  borderRadius: '8px', padding: '6px 10px',
                }}>
                  {icon} {label}
                </div>
              ))}
            </div>

            <button
              onClick={handlePayment}
              disabled={status === 'processing'}
              className="btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: '16px', fontSize: '16px', opacity: status === 'processing' ? 0.6 : 1 }}
            >
              {status === 'processing'
                ? <><Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> Opening payment…</>
                : <><CreditCard size={18} /> Pay {priceDisplay} Securely</>
              }
            </button>
            <p style={{ textAlign: 'center', fontSize: '11px', color: '#b0a898' }}>
              By proceeding, you agree to NotesPoint's terms of service.
            </p>
          </div>
        )}
      </div>
    </PageShell>
  )
}
