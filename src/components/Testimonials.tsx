'use client';

const testimonials = [
  {
    name: 'Amira Hadj',
    role: 'Operations Director, MediSupply DZ',
    city: 'Oran',
    initial: 'A',
    stars: 5,
    text: 'Fret-DZ completely transformed our distribution network. On-time delivery went from 70% to 98% in the first month. Absolutely game-changing for our medical supplies business.',
  },
  {
    name: 'Youssef Chérif',
    role: 'Founder, Atlas Electronics',
    city: 'Constantine',
    initial: 'Y',
    stars: 5,
    text: 'The real-time tracking is a huge win. My clients love knowing exactly when their orders arrive. Fret-DZ made us look more professional as a brand.',
  },
  {
    name: 'Nadia Boumediene',
    role: 'Supply Chain Manager, FoodExpo SPA',
    city: 'Algiers',
    initial: 'N',
    stars: 5,
    text: 'We ship perishables across 12 wilayas every week. Fret-DZ has never let us down. Their commitment to reliability is unmatched in Algeria.',
  },
];

const colors = ['#F97316', '#2D5A8E', '#1E3A5F'];

export default function Testimonials() {
  return (
    <section style={{
      padding: '100px 5%',
      background: '#F8FAFF',
    }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '64px' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            background: 'rgba(249,115,22,0.08)',
            border: '1px solid rgba(249,115,22,0.2)',
            borderRadius: '50px', padding: '8px 18px',
            marginBottom: '20px',
          }}>
            <span style={{ color: '#EA6B0A', fontFamily: 'Outfit', fontWeight: 700, fontSize: '0.85rem' }}>
              CLIENT STORIES
            </span>
          </div>
          <h2 className="section-title">
            Businesses That Trust<br />Fret-DZ Every Day
          </h2>
        </div>

        {/* Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '24px',
        }}>
          {testimonials.map((t, i) => (
            <div
              key={t.name}
              className="animate-fadeInUp"
              style={{
                animationDelay: `${i * 0.15}s`,
                background: 'white',
                borderRadius: '20px',
                padding: '36px 32px',
                border: '1px solid #E2E8F0',
                transition: 'all 0.3s ease',
              }}
              onMouseEnter={e => {
                const el = e.currentTarget as HTMLDivElement;
                el.style.transform = 'translateY(-6px)';
                el.style.boxShadow = '0 20px 60px rgba(10,22,40,0.1)';
              }}
              onMouseLeave={e => {
                const el = e.currentTarget as HTMLDivElement;
                el.style.transform = 'translateY(0)';
                el.style.boxShadow = 'none';
              }}
            >
              {/* Stars */}
              <div style={{ display: 'flex', gap: '4px', marginBottom: '20px' }}>
                {Array(t.stars).fill('⭐').map((s, j) => <span key={j} style={{ fontSize: '0.9rem' }}>{s}</span>)}
              </div>

              {/* Quote */}
              <p style={{
                color: '#334155', fontSize: '0.95rem', lineHeight: 1.75,
                fontStyle: 'italic', marginBottom: '28px',
              }}>
                &quot;{t.text}&quot;
              </p>

              {/* Author */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{
                  width: '48px', height: '48px',
                  background: colors[i],
                  borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'white', fontFamily: 'Outfit', fontWeight: 800,
                  fontSize: '1.1rem', flexShrink: 0,
                }}>{t.initial}</div>
                <div>
                  <div style={{ fontFamily: 'Outfit', fontWeight: 700, color: '#0A1628', fontSize: '0.95rem' }}>{t.name}</div>
                  <div style={{ color: '#94A3B8', fontSize: '0.8rem', marginTop: '2px' }}>{t.role}</div>
                  <div style={{ color: '#F97316', fontSize: '0.78rem', fontWeight: 600, marginTop: '2px' }}>📍 {t.city}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Trust logos strip */}
        <div style={{
          marginTop: '64px',
          textAlign: 'center',
        }}>
          <p style={{ color: '#94A3B8', fontFamily: 'Outfit', fontWeight: 600, fontSize: '0.85rem', letterSpacing: '1px', marginBottom: '28px' }}>
            TRUSTED BY BUSINESSES ACROSS ALGERIA
          </p>
          <div style={{
            display: 'flex', gap: '32px', justifyContent: 'center',
            flexWrap: 'wrap', alignItems: 'center',
          }}>
            {['MediSupply DZ', 'Atlas Electronics', 'FoodExpo SPA', 'BuildTech DZ', 'TechDistrib SPA'].map(name => (
              <div key={name} style={{
                padding: '10px 24px',
                background: 'white',
                border: '1px solid #E2E8F0',
                borderRadius: '50px',
                fontFamily: 'Outfit', fontWeight: 700,
                color: '#334155', fontSize: '0.88rem',
              }}>{name}</div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
