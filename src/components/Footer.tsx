'use client';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer style={{
      background: '#060E1A',
      borderTop: '1px solid rgba(249,115,22,0.15)',
      padding: '60px 5% 30px',
      color: 'rgba(255,255,255,0.55)',
    }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1fr 1fr 1fr',
          gap: '48px',
          marginBottom: '48px',
        }}>
          {/* Brand */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <div style={{
                width: '38px', height: '38px',
                background: 'linear-gradient(135deg, #F97316, #EA6B0A)',
                borderRadius: '9px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
                  <path d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4z"/>
                </svg>
              </div>
              <span style={{
                fontFamily: 'Outfit', fontWeight: 800,
                fontSize: '1.3rem', color: 'white',
              }}>
                Fret<span style={{ color: '#F97316' }}>-DZ</span>
              </span>
            </div>
            <p style={{ fontSize: '0.88rem', lineHeight: 1.7, maxWidth: '280px' }}>
              Algeria&apos;s trusted B2B delivery partner. Fast, reliable, and trackable logistics solutions for businesses nationwide.
            </p>
            <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
              {['LinkedIn', 'Facebook', 'Instagram'].map(s => (
                <div key={s} style={{
                  width: '36px', height: '36px',
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '8px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', fontSize: '0.7rem', color: 'rgba(255,255,255,0.5)',
                  fontFamily: 'Outfit', fontWeight: 700,
                  transition: 'all 0.2s',
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLDivElement).style.background = 'rgba(249,115,22,0.2)';
                  (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(249,115,22,0.4)';
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLDivElement).style.background = 'rgba(255,255,255,0.06)';
                  (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,255,255,0.1)';
                }}
                >
                  {s[0]}
                </div>
              ))}
            </div>
          </div>

          {/* Links */}
          {[
            {
              title: 'Company',
              links: ['About Us', 'Careers', 'Press', 'Partners'],
            },
            {
              title: 'Services',
              links: ['Express Delivery', 'Bulk Shipments', 'Inter-City', 'Last-Mile'],
            },
            {
              title: 'Support',
              links: ['Help Center', 'Track Shipment', 'Contact Us', 'B2B Portal'],
            },
          ].map(col => (
            <div key={col.title}>
              <h4 style={{
                fontFamily: 'Outfit', fontWeight: 700,
                color: 'white', fontSize: '0.95rem',
                marginBottom: '16px',
              }}>{col.title}</h4>
              {col.links.map(link => (
                <div key={link} style={{ marginBottom: '10px' }}>
                  <a
                    href="#"
                    style={{
                      color: 'rgba(255,255,255,0.45)',
                      textDecoration: 'none',
                      fontSize: '0.88rem',
                      fontFamily: 'Inter',
                      transition: 'color 0.2s',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.color = '#F97316')}
                    onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.45)')}
                  >{link}</a>
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div style={{
          borderTop: '1px solid rgba(255,255,255,0.06)',
          paddingTop: '24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
        }}>
          <span style={{ fontSize: '0.82rem' }}>
            © {year} Fret-DZ. All rights reserved.
          </span>
          <div style={{ display: 'flex', gap: '24px' }}>
            {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map(l => (
              <a key={l} href="#" style={{
                color: 'rgba(255,255,255,0.35)',
                textDecoration: 'none', fontSize: '0.8rem',
                transition: 'color 0.2s',
              }}
              onMouseEnter={e => (e.currentTarget.style.color = '#F97316')}
              onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.35)')}
              >{l}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
