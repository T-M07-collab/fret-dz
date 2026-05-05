'use client';
import { useLanguage } from './LanguageToggle';

export default function Stats() {
  const { t } = useLanguage();

  const stats = [
    { value: '48', suffix: 'h', key: 'stats_avg_time', icon: '⚡' },
    { value: '58', suffix: '+', key: 'stats_wilayas', icon: '📍' },
    { value: '99', suffix: '%', key: 'stats_on_time', icon: '✅' },
    { value: '12K', suffix: '+', key: 'stats_clients', icon: '🤝' },
  ];
  return (
    <section style={{
      background: 'linear-gradient(135deg, #0A1628 0%, #1E3A5F 100%)',
      padding: '60px 5%',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Ticker banner above */}
      <div className="ticker-wrap" style={{
        background: 'rgba(249,115,22,0.1)',
        borderTop: '1px solid rgba(249,115,22,0.2)',
        borderBottom: '1px solid rgba(249,115,22,0.2)',
        padding: '10px 0',
        marginBottom: '60px',
        marginLeft: '-5%',
        marginRight: '-5%',
        width: 'calc(100% + 10%)',
      }}>
        <div className="ticker-track">
          {Array(4).fill(null).map((_, i) => (
            <span key={i} style={{
              display: 'inline-flex', alignItems: 'center', gap: '40px',
              paddingRight: '60px',
              color: 'rgba(253,186,116,0.8)',
              fontFamily: 'Outfit', fontWeight: 600, fontSize: '0.85rem', letterSpacing: '1px',
            }}>
              <span>{t('ticker_pickup')}</span>
              <span>{t('ticker_delivery')}</span>
              <span>{t('ticker_tracking')}</span>
              <span>{t('ticker_insured')}</span>
              <span>{t('ticker_support')}</span>
            </span>
          ))}
        </div>
      </div>

      <div style={{
        maxWidth: '1280px', margin: '0 auto',
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '24px',
      }}>
        {stats.map((s, i) => (
          <div
            key={s.key}
            className="animate-fadeInUp"
            style={{
              animationDelay: `${i * 0.1}s`,
              background: 'rgba(255,255,255,0.05)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(249,115,22,0.15)',
              borderRadius: '20px',
              padding: '32px 28px',
              textAlign: 'center',
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(249,115,22,0.5)';
              (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-4px)';
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(249,115,22,0.15)';
              (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)';
            }}
          >
            <div style={{ fontSize: '2rem', marginBottom: '12px' }}>{s.icon}</div>
            <div style={{
              fontFamily: 'Outfit', fontWeight: 900,
              fontSize: '3rem',
              color: 'white', lineHeight: 1,
              marginBottom: '8px',
            }}>
              <span className="gradient-text">{s.value}</span>
              <span style={{ color: '#F97316', fontSize: '2rem' }}>{s.suffix}</span>
            </div>
            <div style={{
              color: 'rgba(255,255,255,0.55)',
              fontFamily: 'Outfit', fontWeight: 500,
              fontSize: '0.9rem',
            }}>{t(s.key)}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
