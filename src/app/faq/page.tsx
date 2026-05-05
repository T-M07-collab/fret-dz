'use client';
import { useState } from 'react';
import Link from 'next/link';

const FAQ_CATEGORIES = [
  {
    id: 'general',
    label: '📦 General',
    questions: [
      {
        q: 'What is FRET-DZ?',
        a: 'FRET-DZ is Algeria\'s leading B2B freight logistics platform. We connect companies that need to ship goods with verified professional drivers across all 58 wilayas. Our platform handles everything from price calculation to real-time tracking.',
      },
      {
        q: 'Which wilayas do you cover?',
        a: 'We cover all 58 Algerian wilayas — from Algiers and Oran to Tamanrasset and Djanet. Our driver network operates nationwide for standard ground freight delivery.',
      },
      {
        q: 'Is FRET-DZ available 24/7?',
        a: 'The platform is accessible 24/7 for booking and tracking. Driver operations are typically active during business hours (08:00–20:00), though accepted shipments can be tracked at any time.',
      },
      {
        q: 'Do you offer express delivery?',
        a: 'Currently, FRET-DZ offers Standard Delivery only (1–5 business days depending on distance). Express delivery is not yet available, ensuring we maintain quality and reasonable pricing.',
      },
    ],
  },
  {
    id: 'pricing',
    label: '💰 Pricing & Payments',
    questions: [
      {
        q: 'How is the shipping price calculated?',
        a: 'Pricing is based on: a base fare of 500 DZD, plus 3.5 DZD/km for distance, 100 DZD/kg for weight, and 80 DZD for each additional package beyond the first. A 10% platform commission is added to the subtotal. Minimum order is 1,200 DZD before commission.',
      },
      {
        q: 'What payment methods are accepted?',
        a: 'We accept BaridiMob (Algérie Poste mobile payment), CIB card, CCP (postal cheque), and Cash on delivery. Payment details are provided upon shipment confirmation.',
      },
      {
        q: 'What is the 10% platform commission?',
        a: 'FRET-DZ charges a 10% commission on each shipment\'s subtotal. This covers driver vetting, insurance, platform maintenance, and customer support. Drivers receive 90% of the base fare directly.',
      },
      {
        q: 'Can I get a receipt or invoice for my shipment?',
        a: 'Yes! After booking, you can download a receipt from the "My Shipments" page by clicking the 🧾 icon on any shipment row. The receipt includes all shipment details, pricing breakdown, and is print-ready as a PDF.',
      },
    ],
  },
  {
    id: 'shipping',
    label: '🚚 Shipping & Delivery',
    questions: [
      {
        q: 'How long does delivery take?',
        a: 'Estimated delivery times: less than 100 km = Same/Next Day; 100–300 km = 1–2 business days; 300–600 km = 2–3 business days; 600–1000 km = 3–4 business days; over 1000 km = 4–5 business days. These are estimates and may vary based on road conditions.',
      },
      {
        q: 'What types of cargo can I ship?',
        a: 'We handle all standard freight including electronics, textiles, food products (non-perishable), industrial parts, retail merchandise, and general cargo. Hazardous materials, live animals, and illegal goods are strictly prohibited.',
      },
      {
        q: 'What is the maximum weight per shipment?',
        a: 'There is no strict weight limit — it depends on the vehicle type of the assigned driver (Camionnette, Camion, etc.). You can specify your total weight when booking and drivers with appropriate vehicles will be matched.',
      },
      {
        q: 'How do I track my shipment?',
        a: 'Each shipment gets a unique tracking code (e.g., FDZ-2026-123456). Visit fret-dz.com/track and enter your code, or use the Track button in your company dashboard. You\'ll see real-time status updates.',
      },
      {
        q: 'What happens if my shipment is delayed?',
        a: 'If a shipment is significantly delayed, you\'ll receive an in-app notification. You can contact support via the Chat feature in your dashboard. We work with drivers to resolve delays as quickly as possible.',
      },
    ],
  },
  {
    id: 'drivers',
    label: '🧑‍✈️ For Drivers',
    questions: [
      {
        q: 'How do I register as a driver?',
        a: 'Register at fret-dz.com/auth/register, select "Driver" as your role, and provide your vehicle type, driver\'s license number, and wilaya. Your account will be verified by our admin team before you can accept deliveries.',
      },
      {
        q: 'How do I accept a delivery?',
        a: 'Once online (set your status to "Online" in your driver dashboard), you\'ll receive notifications for available shipments. Review the details and click "Accept" to claim the delivery.',
      },
      {
        q: 'How do I confirm a delivery?',
        a: 'Scan the recipient\'s QR code, optionally capture a delivery photo and signature, then confirm delivery in your dashboard. The company will be notified automatically.',
      },
      {
        q: 'How and when do I get paid?',
        a: 'Driver earnings (90% of the freight subtotal) are tracked in your Earnings dashboard. Payments are processed via BaridiMob or bank transfer within 3–5 business days after delivery confirmation.',
      },
    ],
  },
  {
    id: 'account',
    label: '👤 Account & Security',
    questions: [
      {
        q: 'How do I reset my password?',
        a: 'Go to fret-dz.com/auth/forgot-password and enter your registered email. You\'ll receive instructions to reset your password. Note: since this is a demo platform, password reset simulates the flow locally.',
      },
      {
        q: 'Is my data secure?',
        a: 'All data in this demo version is stored locally in your browser\'s localStorage. No data is sent to external servers. In production, we would use encrypted, GDPR-compliant cloud storage.',
      },
      {
        q: 'How do I verify my company account?',
        a: 'After registering, submit your trade register (RC) number. An FRET-DZ admin reviews and verifies your account, typically within 24 hours. Verified accounts have a ✅ badge.',
      },
    ],
  },
];

export default function FAQPage() {
  const [openQ, setOpenQ] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState('general');
  const [search, setSearch] = useState('');

  const activeData = FAQ_CATEGORIES.find(c => c.id === activeCategory)!;

  const filteredQuestions = search
    ? FAQ_CATEGORIES.flatMap(c => c.questions).filter(
        q => q.q.toLowerCase().includes(search.toLowerCase()) || q.a.toLowerCase().includes(search.toLowerCase())
      )
    : activeData.questions;

  return (
    <div style={{ fontFamily: 'Inter, sans-serif', minHeight: '100vh', background: 'var(--off-white, #F8FAFF)' }}>
      {/* Header */}
      <header style={{ background: 'linear-gradient(135deg, #0A1628 0%, #1E3A5F 100%)', padding: '80px 24px 60px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-60px', left: '50%', transform: 'translateX(-50%)', width: '400px', height: '400px', background: 'rgba(249,115,22,0.08)', borderRadius: '50%' }} />
        <div style={{ position: 'relative', maxWidth: '720px', margin: '0 auto' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(249,115,22,0.15)', border: '1px solid rgba(249,115,22,0.3)', borderRadius: '50px', padding: '6px 16px', marginBottom: '20px' }}>
            <span style={{ color: '#F97316', fontSize: '0.82rem', fontFamily: 'Outfit, sans-serif', fontWeight: 600 }}>❓ Help Center</span>
          </div>
          <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 900, fontSize: 'clamp(2rem, 5vw, 3rem)', color: 'white', marginBottom: '16px', lineHeight: 1.1 }}>
            Frequently Asked <span style={{ color: '#F97316' }}>Questions</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '1.05rem', marginBottom: '32px', lineHeight: 1.7 }}>
            Everything you need to know about FRET-DZ — from pricing and delivery times to driver registration and account management.
          </p>
          {/* Search */}
          <div style={{ position: 'relative', maxWidth: '480px', margin: '0 auto' }}>
            <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', fontSize: '1.1rem' }}>🔍</span>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search questions…"
              style={{ width: '100%', padding: '14px 16px 14px 46px', borderRadius: '50px', border: '2px solid rgba(255,255,255,0.15)', background: 'rgba(255,255,255,0.08)', color: 'white', fontSize: '0.95rem', outline: 'none', backdropFilter: 'blur(10px)', boxSizing: 'border-box' }}
            />
          </div>
        </div>
      </header>

      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '48px 24px' }}>
        {/* Category tabs */}
        {!search && (
          <div style={{ display: 'flex', gap: '10px', marginBottom: '36px', flexWrap: 'wrap', justifyContent: 'center' }}>
            {FAQ_CATEGORIES.map(cat => (
              <button key={cat.id} onClick={() => { setActiveCategory(cat.id); setOpenQ(null); }}
                style={{ padding: '10px 20px', borderRadius: '50px', border: `2px solid ${activeCategory === cat.id ? '#F97316' : 'rgba(0,0,0,0.12)'}`, background: activeCategory === cat.id ? 'rgba(249,115,22,0.12)' : 'white', color: activeCategory === cat.id ? '#F97316' : '#334155', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.88rem', cursor: 'pointer', transition: 'all 0.2s', boxShadow: activeCategory === cat.id ? '0 4px 14px rgba(249,115,22,0.2)' : '0 1px 4px rgba(0,0,0,0.06)' }}>
                {cat.label}
              </button>
            ))}
          </div>
        )}

        {/* Results count for search */}
        {search && (
          <div style={{ textAlign: 'center', marginBottom: '24px', color: '#64748B', fontFamily: 'Outfit, sans-serif', fontSize: '0.9rem' }}>
            {filteredQuestions.length} result{filteredQuestions.length !== 1 ? 's' : ''} for &ldquo;{search}&rdquo;
          </div>
        )}

        {/* Accordion */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filteredQuestions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 24px', background: 'white', borderRadius: '18px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
              <div style={{ fontSize: '3rem', marginBottom: '12px' }}>🤔</div>
              <p style={{ color: '#64748B', fontFamily: 'Outfit, sans-serif', fontWeight: 600 }}>No results found. Try a different search term.</p>
            </div>
          ) : (
            filteredQuestions.map((item, i) => {
              const key = `${activeCategory}-${i}`;
              const isOpen = openQ === key;
              return (
                <div key={key}
                  style={{ background: 'white', borderRadius: '16px', border: `1px solid ${isOpen ? 'rgba(249,115,22,0.3)' : 'rgba(0,0,0,0.08)'}`, overflow: 'hidden', boxShadow: isOpen ? '0 4px 20px rgba(249,115,22,0.1)' : '0 2px 8px rgba(0,0,0,0.05)', transition: 'all 0.2s' }}>
                  <button
                    onClick={() => setOpenQ(isOpen ? null : key)}
                    style={{ width: '100%', padding: '20px 24px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', textAlign: 'left' }}
                  >
                    <span style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1rem', color: isOpen ? '#F97316' : '#0A1628', flex: 1 }}>{item.q}</span>
                    <span style={{ flexShrink: 0, width: '28px', height: '28px', borderRadius: '50%', background: isOpen ? '#F97316' : 'rgba(249,115,22,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s', transform: isOpen ? 'rotate(45deg)' : 'rotate(0)' }}>
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <path d="M6 1v10M1 6h10" stroke={isOpen ? 'white' : '#F97316'} strokeWidth="2" strokeLinecap="round"/>
                      </svg>
                    </span>
                  </button>
                  {isOpen && (
                    <div style={{ padding: '0 24px 20px', borderTop: '1px solid rgba(249,115,22,0.15)' }}>
                      <p style={{ color: '#475569', fontSize: '0.93rem', lineHeight: 1.75, marginTop: '16px', fontFamily: 'Inter, sans-serif' }}>{item.a}</p>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Still need help? */}
        <div style={{ marginTop: '60px', background: 'linear-gradient(135deg, #0A1628, #1E3A5F)', borderRadius: '24px', padding: '40px', textAlign: 'center' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>💬</div>
          <h2 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.4rem', color: 'white', marginBottom: '10px' }}>Still have questions?</h2>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.92rem', marginBottom: '24px' }}>Our support team is ready to help you with any question.</p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/dashboard/chat" style={{ background: 'linear-gradient(135deg, #F97316, #EA6B0A)', color: 'white', fontFamily: 'Outfit, sans-serif', fontWeight: 700, padding: '12px 28px', borderRadius: '50px', textDecoration: 'none', fontSize: '0.92rem', boxShadow: '0 4px 16px rgba(249,115,22,0.4)' }}>
              💬 Live Chat
            </Link>
            <a href="mailto:contact@fret-dz.com" style={{ background: 'rgba(255,255,255,0.1)', color: 'white', fontFamily: 'Outfit, sans-serif', fontWeight: 600, padding: '12px 28px', borderRadius: '50px', textDecoration: 'none', fontSize: '0.92rem', border: '1px solid rgba(255,255,255,0.2)' }}>
              ✉️ contact@fret-dz.com
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
