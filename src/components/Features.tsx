'use client';

const features = [
  {
    icon: '📍',
    title: 'Real-Time GPS Tracking',
    desc: 'Monitor your shipments live from pickup to delivery. Share tracking links directly with your clients for full transparency.',
  },
  {
    icon: '🤝',
    title: 'Dedicated Account Manager',
    desc: 'Every business gets a personal point of contact. One call, one person — no more being passed around call centers.',
  },
  {
    icon: '🛡️',
    title: 'Full Insurance Coverage',
    desc: 'All shipments are insured. In the rare event of damage or loss, we handle everything quickly and professionally.',
  },
  {
    icon: '📊',
    title: 'Business Dashboard',
    desc: 'Manage all your deliveries from one sleek dashboard. Download reports, track spending, and monitor performance.',
  },
  {
    icon: '🔄',
    title: 'Flexible Pickup Scheduling',
    desc: 'Schedule pickups at your convenience — morning, afternoon, or express. We work around your business hours.',
  },
  {
    icon: '🏷️',
    title: 'Volume Discounts',
    desc: 'The more you ship, the more you save. Custom pricing plans designed for high-volume B2B operations.',
  },
];

export default function Features() {
  return (
    <section id="features" style={{
      padding: '100px 5%',
      background: 'white',
    }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '80px',
          alignItems: 'center',
        }}>
          {/* Left — title */}
          <div>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              background: 'rgba(249,115,22,0.08)',
              border: '1px solid rgba(249,115,22,0.2)',
              borderRadius: '50px', padding: '8px 18px',
              marginBottom: '24px',
            }}>
              <span style={{ color: '#EA6B0A', fontFamily: 'Outfit', fontWeight: 700, fontSize: '0.85rem' }}>
                WHY FRET-DZ
              </span>
            </div>
            <h2 className="section-title" style={{ marginBottom: '20px' }}>
              Built for Business.<br />
              <span style={{ color: '#F97316' }}>Trusted by Thousands.</span>
            </h2>
            <p className="section-subtitle" style={{ marginBottom: '36px' }}>
              We&apos;re not just a delivery company — we&apos;re an extension of your supply chain. Everything we do is designed with your business growth in mind.
            </p>

            {/* Testimonial */}
            <div style={{
              background: '#F8FAFF',
              border: '1px solid #E2E8F0',
              borderRadius: '16px',
              padding: '24px',
            }}>
              <div style={{ display: 'flex', gap: '4px', marginBottom: '12px' }}>
                {Array(5).fill('⭐').map((s, i) => <span key={i}>{s}</span>)}
              </div>
              <p style={{ color: '#334155', fontSize: '0.95rem', lineHeight: 1.7, fontStyle: 'italic', marginBottom: '16px' }}>
                &quot;Since switching to Fret-DZ, our delivery complaints dropped by 80%. Their team is professional and the tracking system keeps our clients happy.&quot;
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '44px', height: '44px',
                  background: 'linear-gradient(135deg, #F97316, #EA6B0A)',
                  borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'white', fontFamily: 'Outfit', fontWeight: 700, fontSize: '1rem',
                }}>K</div>
                <div>
                  <div style={{ fontFamily: 'Outfit', fontWeight: 700, color: '#0A1628', fontSize: '0.9rem' }}>Karim Benali</div>
                  <div style={{ color: '#94A3B8', fontSize: '0.8rem' }}>CEO, TechDistrib SPA — Algiers</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right — features grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '20px',
          }}>
            {features.map((f, i) => (
              <div
                key={f.title}
                className="animate-fadeInUp"
                style={{
                  animationDelay: `${i * 0.08}s`,
                  padding: '24px',
                  background: '#F8FAFF',
                  borderRadius: '16px',
                  border: '1px solid #E2E8F0',
                  transition: 'all 0.3s ease',
                  cursor: 'default',
                }}
                onMouseEnter={e => {
                  const el = e.currentTarget as HTMLDivElement;
                  el.style.background = 'white';
                  el.style.borderColor = '#F97316';
                  el.style.boxShadow = '0 8px 30px rgba(249,115,22,0.1)';
                  el.style.transform = 'translateY(-3px)';
                }}
                onMouseLeave={e => {
                  const el = e.currentTarget as HTMLDivElement;
                  el.style.background = '#F8FAFF';
                  el.style.borderColor = '#E2E8F0';
                  el.style.boxShadow = 'none';
                  el.style.transform = 'translateY(0)';
                }}
              >
                <div style={{ fontSize: '1.8rem', marginBottom: '10px' }}>{f.icon}</div>
                <h3 style={{
                  fontFamily: 'Outfit', fontWeight: 700,
                  fontSize: '0.95rem', color: '#0A1628',
                  marginBottom: '8px',
                }}>{f.title}</h3>
                <p style={{
                  color: '#64748B', fontSize: '0.82rem', lineHeight: 1.6,
                }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
