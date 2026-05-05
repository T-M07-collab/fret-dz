'use client';
import { useLanguage } from './LanguageToggle';

export default function Services() {
  const { t } = useLanguage();

  const services = [
    {
      icon: (
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4z"/>
        </svg>
      ),
      titleKey: 'service_express_title',
      descKey: 'service_express_desc',
      tagKey: 'service_express_tag',
    },
    {
      icon: (
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="2" y="7" width="20" height="14" rx="2"/>
          <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
          <line x1="12" y1="12" x2="12" y2="16"/>
          <line x1="10" y1="14" x2="14" y2="14"/>
        </svg>
      ),
      titleKey: 'service_bulk_title',
      descKey: 'service_bulk_desc',
      tagKey: null,
    },
    {
      icon: (
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M12 2L2 7l10 5 10-5-10-5z"/>
          <path d="M2 17l10 5 10-5"/>
          <path d="M2 12l10 5 10-5"/>
        </svg>
      ),
      titleKey: 'service_intercity_title',
      descKey: 'service_intercity_desc',
      tagKey: null,
    },
    {
      icon: (
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="3" y="3" width="18" height="18" rx="2"/>
          <path d="M3 9h18M9 21V9"/>
        </svg>
      ),
      titleKey: 'service_lastmile_title',
      descKey: 'service_lastmile_desc',
      tagKey: null,
    },
    {
      icon: (
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
        </svg>
      ),
      titleKey: 'service_insured_title',
      descKey: 'service_insured_desc',
      tagKey: null,
    },
    {
      icon: (
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="12" r="10"/>
          <polyline points="12 6 12 12 16 14"/>
        </svg>
      ),
      titleKey: 'service_support_title',
      descKey: 'service_support_desc',
      tagKey: null,
    },
  ];
  return (
    <section id="services" style={{
      padding: '100px 5%',
      background: '#F8FAFF',
    }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '64px' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            background: 'rgba(249,115,22,0.1)',
            border: '1px solid rgba(249,115,22,0.25)',
            borderRadius: '50px', padding: '8px 18px',
            marginBottom: '20px',
          }}>
            <span style={{ color: '#EA6B0A', fontFamily: 'Outfit', fontWeight: 700, fontSize: '0.85rem', letterSpacing: '0.5px' }}>
              {t('services_label')}
            </span>
          </div>
          <h2 className="section-title" style={{ marginBottom: '16px' }}>
            {t('services_title')}
          </h2>
          <p className="section-subtitle" style={{ margin: '0 auto' }}>
            {t('services_sub')}
          </p>
        </div>

        {/* Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '24px',
        }}>
          {services.map((s, i) => (
            <div
              key={s.titleKey}
              className="animate-fadeInUp"
              style={{
                animationDelay: `${i * 0.1}s`,
                background: 'white',
                borderRadius: '20px',
                padding: '36px 32px',
                border: '1px solid #E2E8F0',
                transition: 'all 0.3s ease',
                position: 'relative',
                cursor: 'pointer',
              }}
              onMouseEnter={e => {
                const el = e.currentTarget as HTMLDivElement;
                el.style.transform = 'translateY(-6px)';
                el.style.borderColor = '#F97316';
                el.style.boxShadow = '0 20px 60px rgba(249,115,22,0.12)';
              }}
              onMouseLeave={e => {
                const el = e.currentTarget as HTMLDivElement;
                el.style.transform = 'translateY(0)';
                el.style.borderColor = '#E2E8F0';
                el.style.boxShadow = 'none';
              }}
            >
              {s.tagKey && (
                <div style={{
                  position: 'absolute', top: '20px', right: '20px',
                  background: 'linear-gradient(135deg, #F97316, #EA6B0A)',
                  color: 'white', borderRadius: '50px',
                  padding: '4px 12px',
                  fontFamily: 'Outfit', fontWeight: 700, fontSize: '0.72rem',
                }}>
                  {t(s.tagKey)}
                </div>
              )}
              <div style={{
                width: '60px', height: '60px',
                background: 'linear-gradient(135deg, rgba(249,115,22,0.1), rgba(249,115,22,0.05))',
                borderRadius: '16px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#F97316',
                marginBottom: '20px',
              }}>
                {s.icon}
              </div>
              <h3 style={{
                fontFamily: 'Outfit', fontWeight: 700,
                fontSize: '1.15rem', color: '#0A1628',
                marginBottom: '10px',
              }}>{t(s.titleKey)}</h3>
              <p style={{
                color: '#64748B', fontSize: '0.92rem', lineHeight: 1.7,
              }}>{t(s.descKey)}</p>
              <div style={{
                marginTop: '20px', display: 'flex', alignItems: 'center', gap: '6px',
                color: '#F97316', fontFamily: 'Outfit', fontWeight: 600, fontSize: '0.9rem',
              }}>
                {t('service_learn_more')}
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
