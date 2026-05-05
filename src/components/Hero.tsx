'use client';
import { useLanguage } from './LanguageToggle';

export default function Hero() {
  const { t } = useLanguage();

  return (
    <section
      id="home"
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0A1628 0%, #1E3A5F 60%, #0A1628 100%)',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        overflow: 'hidden',
      }}
    >
      {/* Background grid */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'linear-gradient(rgba(249,115,22,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(249,115,22,0.07) 1px, transparent 1px)',
        backgroundSize: '60px 60px',
      }} />

      {/* Glowing orb */}
      <div style={{
        position: 'absolute',
        top: '10%', right: '-5%',
        width: '600px', height: '600px',
        background: 'radial-gradient(circle, rgba(249,115,22,0.2) 0%, transparent 70%)',
        borderRadius: '50%',
        filter: 'blur(40px)',
      }} />
      <div style={{
        position: 'absolute',
        bottom: '-10%', left: '-5%',
        width: '500px', height: '500px',
        background: 'radial-gradient(circle, rgba(30,58,95,0.8) 0%, transparent 70%)',
        borderRadius: '50%',
        filter: 'blur(40px)',
      }} />

      <div style={{
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '120px 5% 80px',
        width: '100%',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '60px',
        alignItems: 'center',
      }}>
        {/* Left — Copy */}
        <div className="animate-fadeInLeft">
          {/* Badge */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'rgba(249,115,22,0.15)',
            border: '1px solid rgba(249,115,22,0.3)',
            borderRadius: '50px',
            padding: '8px 18px',
            marginBottom: '28px',
          }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#F97316', animation: 'pulse 2s infinite' }} />
            <span style={{ color: '#FDBA74', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.85rem', letterSpacing: '0.5px' }}>
              {t('hero_badge')}
            </span>
          </div>

          <h1 style={{
            fontFamily: 'Outfit, sans-serif',
            fontWeight: 900,
            fontSize: 'clamp(2.8rem, 5vw, 4.2rem)',
            lineHeight: 1.05,
            color: 'white',
            marginBottom: '24px',
          }}>
            {t('hero_title_line1')}<br />
            <span className="gradient-text">{t('hero_title_line2')}</span><br />
            {t('hero_title_line3')}
          </h1>

          <p style={{
            color: 'rgba(255,255,255,0.7)',
            fontSize: '1.1rem',
            lineHeight: 1.8,
            marginBottom: '40px',
            maxWidth: '500px',
          }}>
            {t('hero_sub')}
          </p>

          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            <a href="/auth/register" className="btn-primary">
              {t('hero_btn_start')}
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </a>
            <a href="/track" className="btn-ghost">
              {t('hero_btn_track')}
            </a>
          </div>

          {/* Trust badges */}
          <div style={{
            display: 'flex', gap: '28px', marginTop: '52px', flexWrap: 'wrap',
          }}>
            {[
              { icon: '🛡️', key: 'hero_trust_insured' },
              { icon: '📍', key: 'hero_trust_tracking' },
              { icon: '🤝', key: 'hero_trust_manager' },
            ].map(b => (
              <div key={b.key} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '1.2rem' }}>{b.icon}</span>
                <span style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.9rem', fontFamily: 'Outfit, sans-serif' }}>{t(b.key)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right — Visual Card */}
        <div className="animate-fadeInRight animate-float" style={{ display: 'flex', justifyContent: 'center' }}>
          <div style={{
            background: 'rgba(255,255,255,0.05)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(249,115,22,0.25)',
            borderRadius: '28px',
            padding: '36px',
            width: '100%',
            maxWidth: '440px',
          }}>
            {/* Map placeholder */}
            <div style={{
              background: 'linear-gradient(135deg, #1E3A5F, #2D5A8E)',
              borderRadius: '16px',
              height: '220px',
              position: 'relative',
              overflow: 'hidden',
              marginBottom: '24px',
            }}>
              {/* Simulated route lines */}
              <svg width="100%" height="100%" viewBox="0 0 380 220" style={{ position: 'absolute', inset: 0 }}>
                <defs>
                  <radialGradient id="glow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#F97316" stopOpacity="0.3"/>
                    <stop offset="100%" stopColor="transparent"/>
                  </radialGradient>
                </defs>
                {/* Grid */}
                {Array.from({ length: 8 }).map((_, i) => (
                  <line key={`h${i}`} x1="0" y1={i * 30} x2="380" y2={i * 30} stroke="rgba(255,255,255,0.06)" strokeWidth="1"/>
                ))}
                {Array.from({ length: 13 }).map((_, i) => (
                  <line key={`v${i}`} x1={i * 30} y1="0" x2={i * 30} y2="220" stroke="rgba(255,255,255,0.06)" strokeWidth="1"/>
                ))}
                {/* Route */}
                <path d="M60 170 C100 130 140 100 200 90 C260 80 300 100 320 60" stroke="#F97316" strokeWidth="2.5" fill="none" strokeDasharray="6 3" opacity="0.8"/>
                {/* Nodes */}
                <circle cx="60" cy="170" r="8" fill="#F97316" opacity="0.9"/>
                <circle cx="200" cy="90" r="6" fill="#FDBA74" opacity="0.8"/>
                <circle cx="320" cy="60" r="8" fill="#F97316" opacity="0.9"/>
                {/* Pulse rings */}
                <circle cx="60" cy="170" r="16" fill="none" stroke="#F97316" strokeWidth="1" opacity="0.3"/>
                <circle cx="320" cy="60" r="16" fill="none" stroke="#F97316" strokeWidth="1" opacity="0.3"/>
                {/* Labels */}
                <text x="30" y="195" fill="white" fontSize="10" opacity="0.8" fontFamily="Outfit">Algiers</text>
                <text x="290" y="50" fill="white" fontSize="10" opacity="0.8" fontFamily="Outfit">Oran</text>
              </svg>
              <div style={{
                position: 'absolute', top: '12px', right: '12px',
                background: 'rgba(249,115,22,0.9)',
                borderRadius: '8px', padding: '6px 12px',
                color: 'white', fontFamily: 'Outfit', fontWeight: 700, fontSize: '0.8rem',
              }}>LIVE</div>
            </div>

            {/* Status rows */}
            {[
              { from: 'Algiers', to: 'Oran', status: 'Delivered', eta: '2h ago', color: '#22C55E' },
              { from: 'Constantine', to: 'Annaba', status: 'In Transit', eta: '1h left', color: '#F97316' },
              { from: 'Blida', to: 'Sétif', status: 'Picked Up', eta: '3h left', color: '#FDBA74' },
            ].map((item) => (
              <div key={item.from} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '12px 0',
                borderBottom: '1px solid rgba(255,255,255,0.06)',
              }}>
                <div>
                  <div style={{ color: 'white', fontFamily: 'Outfit', fontWeight: 600, fontSize: '0.9rem' }}>
                    {item.from} → {item.to}
                  </div>
                  <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.78rem', marginTop: '2px' }}>{item.eta}</div>
                </div>
                <div style={{
                  background: `${item.color}20`,
                  color: item.color,
                  border: `1px solid ${item.color}40`,
                  borderRadius: '50px',
                  padding: '4px 12px',
                  fontFamily: 'Outfit', fontWeight: 600, fontSize: '0.78rem',
                }}>
                  {item.status}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div style={{
        position: 'absolute', bottom: '30px', left: '50%', transform: 'translateX(-50%)',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px',
        color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', fontFamily: 'Outfit',
        animation: 'fadeInUp 1s ease 1s both',
      }}>
        <span>Scroll to explore</span>
        <div style={{
          width: '24px', height: '38px',
          border: '2px solid rgba(255,255,255,0.2)',
          borderRadius: '12px',
          display: 'flex', justifyContent: 'center', paddingTop: '6px',
        }}>
          <div style={{
            width: '4px', height: '8px',
            background: '#F97316', borderRadius: '2px',
            animation: 'float 1.5s ease-in-out infinite',
          }}/>
        </div>
      </div>
    </section>
  );
}
