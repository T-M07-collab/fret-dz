'use client';
import { useEffect, useState } from 'react';
import { auth } from '@/lib/auth';
import { updateProfile } from '@/lib/db';
import { type Profile } from '@/lib/supabase';

const WILAYAS = [
  'Adrar','Chlef','Laghouat','Oum El Bouaghi','Batna','Béjaïa','Biskra','Béchar','Blida','Bouira',
  'Tamanrasset','Tébessa','Tlemcen','Tiaret','Tizi Ouzou','Alger','Djelfa','Jijel','Sétif','Saïda',
  'Skikda','Sidi Bel Abbès','Annaba','Guelma','Constantine','Médéa','Mostaganem',"M'Sila",'Mascara','Ouargla',
  'Oran','El Bayadh','Illizi','Bordj Bou Arréridj','Boumerdès','El Tarf','Tindouf','Tissemsilt','El Oued','Khenchela',
  'Souk Ahras','Tipaza','Mila','Aïn Defla','Naâma','Aïn Témouchent','Ghardaïa','Relizane',
  'Timimoun','Bordj Badji Mokhtar','Ouled Djellal','Béni Abbès','In Salah','In Guezzam','Touggourt','Djanet',"El M'Ghair",'El Meniaa',
];

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    full_name: '', company_name: '', phone: '',
    wilaya_id: '', vehicle_type: '', trade_register: '', driver_license: '',
  });

  useEffect(() => {
    auth.getCurrentUser().then(user => {
      if (user) {
        setProfile(user);
        setForm({
          full_name: user.full_name ?? '',
          company_name: user.company_name ?? '',
          phone: user.phone ?? '',
          wilaya_id: user.wilaya_id ? String(user.wilaya_id) : '',
          vehicle_type: user.vehicle_type ?? '',
          trade_register: user.trade_register ?? '',
          driver_license: user.driver_license ?? '',
        });
      }
      setLoading(false);
    });
  }, []);

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;
    setSaving(true); setError(''); setSuccess(false);
    try {
      const updates: Partial<Profile> = {
        full_name: form.full_name,
        company_name: form.company_name || undefined,
        phone: form.phone || undefined,
        wilaya_id: form.wilaya_id ? parseInt(form.wilaya_id) : undefined,
        vehicle_type: form.vehicle_type || undefined,
        trade_register: form.trade_register || undefined,
        driver_license: form.driver_license || undefined,
      };
      await updateProfile(profile.id, updates);
      setProfile(prev => prev ? { ...prev, ...updates } : prev);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch {
      setError('Failed to save profile');
    }
    setSaving(false);
  }

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
      <div style={{ width: '40px', height: '40px', border: '3px solid rgba(249,115,22,0.2)', borderTopColor: '#F97316', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  const ROLE_LABEL: Record<string, string> = { company: '🏢 Company', driver: '🚚 Delivery Driver', admin: '🛡️ Admin' };

  return (
    <div style={{ maxWidth: '680px' }}>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.8rem', marginBottom: '6px' }}>My Profile</h1>
        <p className="dash-text-sub" style={{ fontSize: '0.9rem' }}>
          {profile?.role ? ROLE_LABEL[profile.role] : '—'} · {profile?.verified ? '✅ Verified' : '⏳ Pending verification'}
        </p>
      </div>

      <div className="dash-card" style={{ padding: '22px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '18px' }}>
        <div style={{ width: '72px', height: '72px', background: 'linear-gradient(135deg, #F97316, #EA6B0A)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '2rem', color: 'white', flexShrink: 0 }}>
          {form.full_name?.[0]?.toUpperCase() ?? '?'}
        </div>
        <div>
          <div className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1.1rem' }}>{form.full_name || 'Your Name'}</div>
          <div className="dash-text-muted" style={{ fontSize: '0.82rem', marginTop: '3px' }}>{form.company_name || form.vehicle_type || 'Profile incomplete'}</div>
          <div className="dash-text-faint" style={{ fontSize: '0.75rem', marginTop: '3px' }}>{form.phone || 'No phone set'}</div>
        </div>
      </div>

      {error && <div style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '12px', padding: '12px 16px', marginBottom: '16px', color: '#FCA5A5', fontSize: '0.88rem' }}>{error}</div>}
      {success && <div style={{ background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: '12px', padding: '12px 16px', marginBottom: '16px', color: '#86EFAC', fontSize: '0.88rem' }}>✅ Profile updated successfully!</div>}

      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="dash-card" style={{ padding: '22px' }}>
          <h3 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.95rem', marginBottom: '16px' }}>👤 Personal Info</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label className="dash-text-muted" style={{ fontSize: '0.82rem', fontFamily: 'Outfit, sans-serif', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Full Name</label>
              <input value={form.full_name} onChange={e => set('full_name', e.target.value)} className="dash-input"
                style={{ width: '100%', padding: '12px 14px', fontSize: '0.9rem' }} placeholder="Ahmed Benali"
                onFocus={e => (e.currentTarget.style.borderColor = '#F97316')} onBlur={e => (e.currentTarget.style.borderColor = 'var(--dash-border)')} />
            </div>
            <div>
              <label className="dash-text-muted" style={{ fontSize: '0.82rem', fontFamily: 'Outfit, sans-serif', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Phone Number</label>
              <input value={form.phone} onChange={e => set('phone', e.target.value)} className="dash-input" type="tel"
                style={{ width: '100%', padding: '12px 14px', fontSize: '0.9rem' }} placeholder="+213 55X XXX XXX"
                onFocus={e => (e.currentTarget.style.borderColor = '#F97316')} onBlur={e => (e.currentTarget.style.borderColor = 'var(--dash-border)')} />
            </div>
            <div>
              <label className="dash-text-muted" style={{ fontSize: '0.82rem', fontFamily: 'Outfit, sans-serif', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Wilaya</label>
              <select value={form.wilaya_id} onChange={e => set('wilaya_id', e.target.value)} className="dash-input"
                style={{ width: '100%', padding: '12px 14px', fontSize: '0.9rem', cursor: 'pointer' }}
                onFocus={e => (e.currentTarget.style.borderColor = '#F97316')} onBlur={e => (e.currentTarget.style.borderColor = 'var(--dash-border)')}>
                <option value="">Select wilaya</option>
                {WILAYAS.map((w, i) => <option key={i+1} value={i+1}>{String(i+1).padStart(2,'0')} — {w}</option>)}
              </select>
            </div>
          </div>
        </div>

        {profile?.role === 'company' && (
          <div className="dash-card" style={{ padding: '22px' }}>
            <h3 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.95rem', marginBottom: '16px' }}>🏢 Company Info</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label className="dash-text-muted" style={{ fontSize: '0.82rem', fontFamily: 'Outfit, sans-serif', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Company Name</label>
                <input value={form.company_name} onChange={e => set('company_name', e.target.value)} className="dash-input"
                  style={{ width: '100%', padding: '12px 14px', fontSize: '0.9rem' }} placeholder="Atlas Electronics SARL"
                  onFocus={e => (e.currentTarget.style.borderColor = '#F97316')} onBlur={e => (e.currentTarget.style.borderColor = 'var(--dash-border)')} />
              </div>
              <div>
                <label className="dash-text-muted" style={{ fontSize: '0.82rem', fontFamily: 'Outfit, sans-serif', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Trade Register (RC)</label>
                <input value={form.trade_register} onChange={e => set('trade_register', e.target.value)} className="dash-input"
                  style={{ width: '100%', padding: '12px 14px', fontSize: '0.9rem' }} placeholder="16/00-XXXXXXXX B 16"
                  onFocus={e => (e.currentTarget.style.borderColor = '#F97316')} onBlur={e => (e.currentTarget.style.borderColor = 'var(--dash-border)')} />
              </div>
            </div>
          </div>
        )}

        {profile?.role === 'driver' && (
          <div className="dash-card" style={{ padding: '22px' }}>
            <h3 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.95rem', marginBottom: '16px' }}>🚚 Driver Info</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label className="dash-text-muted" style={{ fontSize: '0.82rem', fontFamily: 'Outfit, sans-serif', fontWeight: 500, display: 'block', marginBottom: '6px' }}>License Number</label>
                <input value={form.driver_license} onChange={e => set('driver_license', e.target.value)} className="dash-input"
                  style={{ width: '100%', padding: '12px 14px', fontSize: '0.9rem' }} placeholder="DZ-XXXXXXXXX"
                  onFocus={e => (e.currentTarget.style.borderColor = '#F97316')} onBlur={e => (e.currentTarget.style.borderColor = 'var(--dash-border)')} />
              </div>
              <div>
                <label className="dash-text-muted" style={{ fontSize: '0.82rem', fontFamily: 'Outfit, sans-serif', fontWeight: 500, display: 'block', marginBottom: '6px' }}>Vehicle Type</label>
                <select value={form.vehicle_type} onChange={e => set('vehicle_type', e.target.value)} className="dash-input"
                  style={{ width: '100%', padding: '12px 14px', fontSize: '0.9rem', cursor: 'pointer' }}
                  onFocus={e => (e.currentTarget.style.borderColor = '#F97316')} onBlur={e => (e.currentTarget.style.borderColor = 'var(--dash-border)')}>
                  <option value="">Select vehicle</option>
                  {['Camionnette', 'Camion léger', 'Semi-remorque', 'Fourgon', 'Moto'].map(v => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
            </div>
          </div>
        )}

        <button type="submit" disabled={saving} className="btn-primary" style={{ alignSelf: 'flex-start', opacity: saving ? 0.7 : 1 }}>
          {saving ? 'Saving…' : '💾 Save Changes'}
        </button>
      </form>
    </div>
  );
}
