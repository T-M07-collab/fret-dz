'use client';
import Link from 'next/link';

const PLANS = [
  {
    name: 'Free',
    price: '0',
    period: 'forever',
    icon: '🆓',
    color: '#94A3B8',
    features: [
      '5 shipments/month',
      'Basic tracking',
      'Email support',
      'Standard delivery only',
      'Basic dashboard',
    ],
    missing: ['Priority drivers', 'Analytics', 'Chat support', 'API access', 'PDF invoices'],
    cta: 'Get Started Free',
    href: '/auth/register',
    popular: false,
  },
  {
    name: 'Premium',
    price: '4,900',
    period: 'month',
    icon: '⚡',
    color: '#F97316',
    features: [
      'Unlimited shipments',
      'Real-time GPS tracking',
      'Priority driver matching',
      'In-app chat',
      'PDF invoices & receipts',
      'Advanced analytics',
      'Multi-vehicle support',
      'Priority email & chat support',
    ],
    missing: ['Dedicated account manager', 'Custom API'],
    cta: 'Start Premium',
    href: '/auth/register?plan=premium',
    popular: true,
  },
  {
    name: 'Enterprise',
    price: '14,900',
    period: 'month',
    icon: '🏢',
    color: '#A78BFA',
    features: [
      'Everything in Premium',
      'Dedicated account manager',
      'Custom API integration',
      'White-label option',
      'SLA guarantee',
      'Unlimited users',
      'Custom reports',
      'Onboarding support',
      'Advanced loyalty rewards',
    ],
    missing: [],
    cta: 'Contact Sales',
    href: '/contact',
    popular: false,
  },
];

export default function PricingPage() {
  return (
    <div style={{ minHeight: '100vh', background: '#060E1A' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '80px 5% 80px' }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '64px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(249,115,22,0.1)', border: '1px solid rgba(249,115,22,0.25)', borderRadius: '50px', padding: '6px 16px', marginBottom: '20px' }}>
            <span style={{ color: '#F97316', fontSize: '0.85rem', fontFamily: 'Outfit, sans-serif', fontWeight: 600 }}>💳 Subscription Plans</span>
          </div>
          <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: 'clamp(2rem,4vw,2.8rem)', color: 'white', marginBottom: '14px' }}>
            Simple, <span style={{ background: 'linear-gradient(135deg,#F97316,#FDBA74)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Transparent</span> Pricing
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '1.05rem', maxWidth: '520px', margin: '0 auto' }}>
            Start free. Scale as you grow. All plans include the 10% commission model on deliveries.
          </p>
        </div>

        {/* Plans Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', alignItems: 'start' }}>
          {PLANS.map(plan => (
            <div key={plan.name} style={{
              background: plan.popular ? 'rgba(249,115,22,0.06)' : 'rgba(255,255,255,0.03)',
              border: `1px solid ${plan.popular ? 'rgba(249,115,22,0.4)' : 'rgba(255,255,255,0.08)'}`,
              borderRadius: '24px', padding: '32px', position: 'relative', overflow: 'hidden',
            }}>
              {plan.popular && (
                <div style={{ position: 'absolute', top: '16px', right: '16px', background: '#F97316', color: 'white', borderRadius: '50px', padding: '4px 12px', fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.75rem' }}>
                  MOST POPULAR
                </div>
              )}

              {/* Plan header */}
              <div style={{ marginBottom: '24px' }}>
                <div style={{ fontSize: '2rem', marginBottom: '10px' }}>{plan.icon}</div>
                <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.3rem', color: 'white', marginBottom: '6px' }}>{plan.name}</div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                  <span style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '2.4rem', color: plan.color }}>{plan.price}</span>
                  <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem' }}>{plan.price !== '0' ? `DZD/${plan.period}` : plan.period}</span>
                </div>
              </div>

              {/* Features */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
                {plan.features.map(f => (
                  <div key={f} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.88rem' }}>
                    <span style={{ color: '#22C55E', flexShrink: 0 }}>✓</span>
                    <span style={{ color: 'rgba(255,255,255,0.8)' }}>{f}</span>
                  </div>
                ))}
                {plan.missing.map(f => (
                  <div key={f} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.88rem' }}>
                    <span style={{ color: 'rgba(255,255,255,0.2)', flexShrink: 0 }}>✗</span>
                    <span style={{ color: 'rgba(255,255,255,0.25)', textDecoration: 'line-through' }}>{f}</span>
                  </div>
                ))}
              </div>

              <Link href={plan.href} style={{
                display: 'block', textAlign: 'center', textDecoration: 'none',
                padding: '13px 24px', borderRadius: '50px',
                background: plan.popular ? 'linear-gradient(135deg, #F97316, #EA6B0A)' : `rgba(255,255,255,0.07)`,
                border: plan.popular ? 'none' : '1px solid rgba(255,255,255,0.15)',
                color: 'white', fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.95rem',
                boxShadow: plan.popular ? '0 8px 30px rgba(249,115,22,0.35)' : 'none',
                transition: 'all 0.2s',
              }}>
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>

        {/* FAQ bottom */}
        <div style={{ marginTop: '64px', textAlign: 'center' }}>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.9rem' }}>
            All plans include a <strong style={{ color: 'white' }}>10% platform commission</strong> on each delivery. Subscription fee covers platform access & support.
          </p>
          <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'center', gap: '24px', flexWrap: 'wrap' }}>
            {['Cancel anytime', 'No setup fees', 'DZD pricing', '58 wilayas coverage'].map(b => (
              <div key={b} style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem' }}>
                <span style={{ color: '#22C55E' }}>✓</span> {b}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
