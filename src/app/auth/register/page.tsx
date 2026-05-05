'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { WILAYAS } from '@/lib/store';

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState<'company' | 'driver'>('company');
  const [form, setForm] = useState({
    full_name: '', company_name: '', email: '', password: '', confirm_password: '',
    phone: '', wilaya_id: '', trade_register: '', driver_license: '', vehicle_type: 'Camionnette',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    auth.getCurrentUser().then(user => {
      if (user) router.push(`/dashboard/${user.role}`);
    });
  }, [router]);

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.password !== form.confirm_password) { setError('Passwords do not match'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setLoading(true); setError('');
    try {
      await auth.register({
        email: form.email, password: form.password,
        full_name: form.full_name, role,
        company_name: role === 'company' ? form.company_name : undefined,
        phone: form.phone,
        wilaya_id: form.wilaya_id ? parseInt(form.wilaya_id) : undefined,
        trade_register: role === 'company' ? form.trade_register : undefined,
        driver_license: role === 'driver' ? form.driver_license : undefined,
        vehicle_type: role === 'driver' ? form.vehicle_type : undefined,
      });
      // Supabase may require email confirmation depending on project settings
      setSuccess(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Registration failed');
      setLoading(false);
    }
  }

  const input = {
    width: '100%', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: '12px', padding: '12px 14px', color: 'white', fontSize: '0.88rem',
    outline: 'none', fontFamily: 'Inter, sans-serif', boxSizing: 'border-box' as const,
  };
  const label = { display: 'block' as const, color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', fontFamily: 'Outfit, sans-serif', marginBottom: '5px' };

  if (success) return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg,#060E1A 0%,#0A1628 60%,#0F1F3D 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div style={{ textAlign: 'center', maxWidth: '400px' }}>
        <div style={{ fontSize: '4rem', marginBottom: '16px' }}>✅</div>
        <h2 style={{ fontFamily: 'Outfit, sans-serif', color: 'white', fontWeight: 800, fontSize: '1.6rem', marginBottom: '12px' }}>Account Created!</h2>
        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.92rem', marginBottom: '24px', lineHeight: 1.7 }}>
          Please check your email and click the confirmation link to activate your account. Then sign in below.
        </p>
        <Link href="/auth/login" style={{ background: 'linear-gradient(135deg,#F97316,#EA6B0A)', color: 'white', padding: '14px 32px', borderRadius: '12px', textDecoration: 'none', fontFamily: 'Outfit, sans-serif', fontWeight: 700 }}>
          → Go to Login
        </Link>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg,#060E1A 0%,#0A1628 60%,#0F1F3D 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', fontFamily: 'Inter, sans-serif' }}>
      <div style={{ width: '100%', maxWidth: '560px' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <Link href="/" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '44px', height: '44px', background: 'linear-gradient(135deg,#F97316,#EA6B0A)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="white"><path d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4z"/></svg>
            </div>
            <span style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.6rem', color: 'white' }}>
              Fret<span style={{ color: '#F97316' }}>-DZ</span>
            </span>
          </Link>
        </div>

        <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '24px', padding: '32px' }}>
          <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.5rem', color: 'white', marginBottom: '6px' }}>Create Account</h1>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.88rem', marginBottom: '24px' }}>Join FRET-DZ and start shipping</p>

          {/* Role selector */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '24px' }}>
            {(['company', 'driver'] as const).map(r => (
              <button key={r} type="button" onClick={() => setRole(r)} style={{
                padding: '14px', borderRadius: '14px', cursor: 'pointer', transition: 'all 0.2s', textAlign: 'center',
                background: role === r ? 'rgba(249,115,22,0.15)' : 'rgba(255,255,255,0.04)',
                border: `2px solid ${role === r ? '#F97316' : 'rgba(255,255,255,0.1)'}`,
              }}>
                <div style={{ fontSize: '1.8rem', marginBottom: '6px' }}>{r === 'company' ? '🏢' : '🚚'}</div>
                <div style={{ color: role === r ? '#F97316' : 'rgba(255,255,255,0.6)', fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.9rem', textTransform: 'capitalize' }}>{r}</div>
                <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.75rem', marginTop: '2px' }}>
                  {r === 'company' ? 'Book shipments' : 'Deliver packages'}
                </div>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={label}>Full Name *</label>
                <input required value={form.full_name} onChange={e => set('full_name', e.target.value)} placeholder="Ahmed Benali" style={input}
                  onFocus={e => (e.currentTarget.style.borderColor = '#F97316')}
                  onBlur={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)')} />
              </div>
              {role === 'company' && (
                <div>
                  <label style={label}>Company Name *</label>
                  <input required value={form.company_name} onChange={e => set('company_name', e.target.value)} placeholder="My Company SARL" style={input}
                    onFocus={e => (e.currentTarget.style.borderColor = '#F97316')}
                    onBlur={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)')} />
                </div>
              )}
              {role === 'driver' && (
                <div>
                  <label style={label}>Vehicle Type *</label>
                  <select required value={form.vehicle_type} onChange={e => set('vehicle_type', e.target.value)} style={{ ...input, cursor: 'pointer' }}
                    onFocus={e => (e.currentTarget.style.borderColor = '#F97316')}
                    onBlur={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)')}>
                    {['Moto', 'Fourgon', 'Camionnette', 'Camion léger', 'Semi-remorque'].map(v => (
                      <option key={v} value={v}>{v}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={label}>Email *</label>
                <input type="email" required value={form.email} onChange={e => set('email', e.target.value)} placeholder="you@example.dz" style={input}
                  onFocus={e => (e.currentTarget.style.borderColor = '#F97316')}
                  onBlur={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)')} />
              </div>
              <div>
                <label style={label}>Phone</label>
                <input type="tel" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="0555123456" style={input}
                  onFocus={e => (e.currentTarget.style.borderColor = '#F97316')}
                  onBlur={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)')} />
              </div>
            </div>

            <div>
              <label style={label}>Wilaya</label>
              <select value={form.wilaya_id} onChange={e => set('wilaya_id', e.target.value)} style={{ ...input, cursor: 'pointer' }}
                onFocus={e => (e.currentTarget.style.borderColor = '#F97316')}
                onBlur={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)')}>
                <option value="">Select your wilaya</option>
                {WILAYAS.map(w => <option key={w.id} value={w.id}>{w.id.toString().padStart(2,'0')} — {w.name_fr}</option>)}
              </select>
            </div>

            {role === 'company' && (
              <div>
                <label style={label}>Trade Register (RC)</label>
                <input value={form.trade_register} onChange={e => set('trade_register', e.target.value)} placeholder="RC-16-XXXXXX" style={input}
                  onFocus={e => (e.currentTarget.style.borderColor = '#F97316')}
                  onBlur={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)')} />
              </div>
            )}
            {role === 'driver' && (
              <div>
                <label style={label}>Driver License Number</label>
                <input value={form.driver_license} onChange={e => set('driver_license', e.target.value)} placeholder="DL-16-XXXXXX" style={input}
                  onFocus={e => (e.currentTarget.style.borderColor = '#F97316')}
                  onBlur={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)')} />
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={label}>Password *</label>
                <input type="password" required value={form.password} onChange={e => set('password', e.target.value)} placeholder="Min 6 characters" style={input}
                  onFocus={e => (e.currentTarget.style.borderColor = '#F97316')}
                  onBlur={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)')} />
              </div>
              <div>
                <label style={label}>Confirm Password *</label>
                <input type="password" required value={form.confirm_password} onChange={e => set('confirm_password', e.target.value)} placeholder="Repeat password" style={input}
                  onFocus={e => (e.currentTarget.style.borderColor = '#F97316')}
                  onBlur={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)')} />
              </div>
            </div>

            {error && <div style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '10px', padding: '11px 14px', color: '#FCA5A5', fontSize: '0.85rem' }}>{error}</div>}

            <button type="submit" disabled={loading} style={{
              background: loading ? 'rgba(249,115,22,0.5)' : 'linear-gradient(135deg,#F97316,#EA6B0A)',
              border: 'none', borderRadius: '12px', padding: '14px', color: 'white',
              fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1rem',
              cursor: loading ? 'not-allowed' : 'pointer', transition: 'all 0.2s',
              boxShadow: loading ? 'none' : '0 4px 20px rgba(249,115,22,0.35)', marginTop: '4px',
            }}>
              {loading ? 'Creating account…' : '✅ Create Account'}
            </button>
          </form>

          <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)', fontSize: '0.85rem', marginTop: '20px' }}>
            Already have an account?{' '}
            <Link href="/auth/login" style={{ color: '#F97316', textDecoration: 'none', fontWeight: 600 }}>Sign in</Link>
          </p>
        </div>
        <style>{`select option { background: #0A1628; color: white; }`}</style>
      </div>
    </div>
  );
}
