'use client';
import { useLanguage } from './LanguageToggle';

export default function HowItWorks() {
  const { t } = useLanguage();

  const steps = [
    {
      num: '01',
      titleKey: 'how_step1_title',
      descKey: 'how_step1_desc',
      icon: '📋',
    },
    {
      num: '02',
      titleKey: 'how_step2_title',
      descKey: 'how_step2_desc',
      icon: '🚚',
    },
    {
      num: '03',
      titleKey: 'how_step3_title',
      descKey: 'how_step3_desc',
      icon: '📍',
    },
    {
      num: '04',
      titleKey: 'how_step4_title',
      descKey: 'how_step4_desc',
      icon: '✅',
    },
  ];
  return (
    <section id="how-it-works" style={{
      padding: '100px 5%',
      background: 'linear-gradient(135deg, #0A1628 0%, #1E3A5F 100%)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Background dots */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'radial-gradient(rgba(249,115,22,0.08) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
      }}/>

      <div style={{ maxWidth: '1280px', margin: '0 auto', position: 'relative' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '72px' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            background: 'rgba(249,115,22,0.15)',
            border: '1px solid rgba(249,115,22,0.3)',
            borderRadius: '50px', padding: '8px 18px',
            marginBottom: '20px',
          }}>
            <span style={{ color: '#FDBA74', fontFamily: 'Outfit', fontWeight: 700, fontSize: '0.85rem' }}>
              HOW IT WORKS
            </span>
          </div>
          <h2 style={{
            fontFamily: 'Outfit', fontWeight: 900,
            fontSize: 'clamp(2rem, 4vw, 3rem)',
            color: 'white', marginBottom: '16px',
          }}>
            4 Simple Steps to<br />
            <span className="gradient-text">Stress-Free Delivery</span>
          </h2>
          <p style={{
            color: 'rgba(255,255,255,0.6)', fontSize: '1.05rem',
            lineHeight: 1.7, maxWidth: '500px', margin: '0 auto',
          }}>
            Our streamlined process ensures your goods move fast and safely from A to B — every time.
          </p>
        </div>

        {/* Steps */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '24px',
          position: 'relative',
        }}>
          {/* Connecting line */}
          <div style={{
            position: 'absolute',
            top: '52px', left: '12.5%', right: '12.5%',
            height: '2px',
            background: 'linear-gradient(90deg, transparent, rgba(249,115,22,0.4), rgba(249,115,22,0.4), transparent)',
            zIndex: 0,
          }}/>

          {steps.map((step, i) => (
            <div
              key={step.num}
              className="animate-fadeInUp"
              style={{
                animationDelay: `${i * 0.15}s`,
                textAlign: 'center',
                position: 'relative',
                zIndex: 1,
              }}
            >
              {/* Circle */}
              <div style={{
                width: '88px', height: '88px',
                background: 'linear-gradient(135deg, #F97316, #EA6B0A)',
                borderRadius: '50%',
                display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 24px',
                boxShadow: '0 8px 32px rgba(249,115,22,0.4)',
                fontSize: '1.8rem',
              }}>
                {step.icon}
              </div>

              <div style={{
                color: '#F97316', fontFamily: 'Outfit', fontWeight: 700,
                fontSize: '0.8rem', letterSpacing: '2px', marginBottom: '8px',
              }}>STEP {step.num}</div>

              <h3 style={{
                fontFamily: 'Outfit', fontWeight: 700,
                fontSize: '1.1rem', color: 'white',
                marginBottom: '12px',
              }}>{t(step.titleKey)}</h3>

              <p style={{
                color: 'rgba(255,255,255,0.55)',
                fontSize: '0.88rem', lineHeight: 1.7,
              }}>{t(step.descKey)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
