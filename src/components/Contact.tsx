'use client';
import { useState } from 'react';

type QuoteForm = { name: string; company: string; email: string; phone: string; wilayas: string; message: string };

export default function Contact() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState('');
  const [form, setForm]           = useState<QuoteForm>({
    name: '', company: '', email: '', phone: '', wilayas: '', message: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const quotes = JSON.parse(localStorage.getItem('fdz_quotes') ?? '[]');
      quotes.push({ ...form, status: 'pending', id: Date.now().toString(), created_at: new Date().toISOString() });
      localStorage.setItem('fdz_quotes', JSON.stringify(quotes));
      setSubmitted(true);
    } catch {
      setError('Something went wrong. Please try again or call us directly.');
    }
    setLoading(false);
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '14px 18px',
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: '12px',
    color: 'white',
    fontFamily: 'Inter, sans-serif',
    fontSize: '0.95rem',
    outline: 'none',
    transition: 'border-color 0.2s',
  };

  return (
    <section id="contact" style={{
      padding: '100px 5%',
      background: 'linear-gradient(135deg, #0A1628 0%, #1E3A5F 100%)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute', top: 0, right: 0,
        width: '500px', height: '500px',
        background: 'radial-gradient(circle, rgba(249,115,22,0.12) 0%, transparent 70%)',
        borderRadius: '50%',
      }}/>

      <div style={{ maxWidth: '1280px', margin: '0 auto', position: 'relative' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '80px',
          alignItems: 'start',
        }}>
          {/* Left */}
          <div>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              background: 'rgba(249,115,22,0.15)',
              border: '1px solid rgba(249,115,22,0.3)',
              borderRadius: '50px', padding: '8px 18px',
              marginBottom: '24px',
            }}>
              <span style={{ color: '#FDBA74', fontFamily: 'Outfit', fontWeight: 700, fontSize: '0.85rem' }}>
                GET A QUOTE
              </span>
            </div>
            <h2 style={{
              fontFamily: 'Outfit', fontWeight: 900,
              fontSize: 'clamp(2rem, 4vw, 3rem)',
              color: 'white', lineHeight: 1.1,
              marginBottom: '20px',
            }}>
              Ready to Upgrade<br />
              <span className="gradient-text">Your Deliveries?</span>
            </h2>
            <p style={{
              color: 'rgba(255,255,255,0.6)',
              fontSize: '1.05rem', lineHeight: 1.7,
              marginBottom: '48px', maxWidth: '440px',
            }}>
              Fill out the form and our team will contact you within 2 business hours with a custom pricing plan for your business.
            </p>

            {[
              { icon: '📞', label: 'Call Us', value: '+213 (0) 555 123 456' },
              { icon: '📧', label: 'Email Us', value: 'contact@fret-dz.com' },
              { icon: '🕐', label: 'Business Hours', value: 'Sun–Thu: 8:00 AM – 6:00 PM' },
            ].map(c => (
              <div key={c.label} style={{
                display: 'flex', alignItems: 'center', gap: '16px',
                marginBottom: '20px',
              }}>
                <div style={{
                  width: '48px', height: '48px',
                  background: 'rgba(249,115,22,0.15)',
                  border: '1px solid rgba(249,115,22,0.3)',
                  borderRadius: '12px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.3rem', flexShrink: 0,
                }}>{c.icon}</div>
                <div>
                  <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.78rem', fontFamily: 'Outfit', marginBottom: '2px' }}>{c.label}</div>
                  <div style={{ color: 'white', fontFamily: 'Outfit', fontWeight: 600, fontSize: '0.95rem' }}>{c.value}</div>
                </div>
              </div>
            ))}

            {/* Track shipment link */}
            <a href="/track" style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              marginTop: '12px',
              color: '#FDBA74', textDecoration: 'none',
              fontFamily: 'Outfit', fontWeight: 600, fontSize: '0.95rem',
              border: '1px solid rgba(253,186,116,0.3)',
              borderRadius: '50px', padding: '10px 20px',
              background: 'rgba(253,186,116,0.07)',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(253,186,116,0.15)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'rgba(253,186,116,0.07)')}
            >
              📍 Track a Shipment
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </a>
          </div>

          {/* Right — Form */}
          <div style={{
            background: 'rgba(255,255,255,0.04)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '24px',
            padding: '40px',
          }}>
            {submitted ? (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <div style={{ fontSize: '3.5rem', marginBottom: '20px' }}>🎉</div>
                <h3 style={{ fontFamily: 'Outfit', fontWeight: 800, color: 'white', fontSize: '1.5rem', marginBottom: '12px' }}>
                  Request Received!
                </h3>
                <p style={{ color: 'rgba(255,255,255,0.6)', lineHeight: 1.7 }}>
                  Thank you, <strong style={{ color: '#FDBA74' }}>{form.name}</strong>! Our team will reach out within 2 business hours with your custom quote.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <h3 style={{ fontFamily: 'Outfit', fontWeight: 800, color: 'white', fontSize: '1.3rem', marginBottom: '8px' }}>
                  Get Your Free Quote
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <input required placeholder="Your Name" style={inputStyle}
                    value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                    onFocus={e => e.target.style.borderColor = '#F97316'}
                    onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'}
                  />
                  <input required placeholder="Company Name" style={inputStyle}
                    value={form.company} onChange={e => setForm({ ...form, company: e.target.value })}
                    onFocus={e => e.target.style.borderColor = '#F97316'}
                    onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <input required type="email" placeholder="Email Address" style={inputStyle}
                    value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                    onFocus={e => e.target.style.borderColor = '#F97316'}
                    onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'}
                  />
                  <input placeholder="Phone Number" style={inputStyle}
                    value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}
                    onFocus={e => e.target.style.borderColor = '#F97316'}
                    onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'}
                  />
                </div>
                <input placeholder="Delivery wilayas (e.g. Algiers, Oran, Sétif)" style={inputStyle}
                  value={form.wilayas} onChange={e => setForm({ ...form, wilayas: e.target.value })}
                  onFocus={e => e.target.style.borderColor = '#F97316'}
                  onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'}
                />
                <textarea rows={4} placeholder="Tell us about your delivery needs..." style={{ ...inputStyle, resize: 'none' }}
                  value={form.message} onChange={e => setForm({ ...form, message: e.target.value })}
                  onFocus={e => e.target.style.borderColor = '#F97316'}
                  onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'}
                />

                {error && (
                  <div style={{
                    background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
                    borderRadius: '10px', padding: '12px 16px',
                    color: '#FCA5A5', fontSize: '0.88rem', fontFamily: 'Outfit',
                  }}>
                    ⚠️ {error}
                  </div>
                )}

                <button type="submit" disabled={loading} className="btn-primary" style={{ justifyContent: 'center', padding: '16px', opacity: loading ? 0.7 : 1 }}>
                  {loading ? 'Sending...' : 'Send My Request'}
                  {!loading && (
                    <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path d="M5 12h14M12 5l7 7-7 7"/>
                    </svg>
                  )}
                </button>
                <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.78rem', textAlign: 'center' }}>
                  🔒 Your information is confidential and never shared.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
