'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import LanguageToggle, { useLanguage } from './LanguageToggle';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = [
    { label: t('nav_services'), href: '#services' },
    { label: t('nav_how_it_works'), href: '#how-it-works' },
    { label: t('nav_features'), href: '#features' },
    { label: t('nav_contact'), href: '#contact' },
  ];
  const extraLinks = [
    { label: t('nav_calculator'), href: '/calculator' },
    { label: t('nav_pricing'), href: '/pricing' },
    { label: 'FAQ', href: '/faq' },
  ];

  return (
    <nav
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        transition: 'all 0.4s ease',
        background: scrolled ? 'rgba(10,22,40,0.95)' : 'transparent',
        backdropFilter: scrolled ? 'blur(20px)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(249,115,22,0.2)' : '1px solid transparent',
        padding: '0 5%',
      }}
    >
      <div style={{
        maxWidth: '1280px',
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '72px',
      }}>
        {/* Logo */}
        <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '40px', height: '40px',
            background: 'linear-gradient(135deg, #F97316, #EA6B0A)',
            borderRadius: '10px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="white">
              <path d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4zM6 18.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm13.5-9l1.96 2.5H17V9.5h2.5zm-1.5 9c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/>
            </svg>
          </div>
          <span style={{
            fontFamily: 'Outfit, sans-serif',
            fontWeight: 800,
            fontSize: '1.4rem',
            color: 'white',
            letterSpacing: '-0.5px',
          }}>
            Fret<span style={{ color: '#F97316' }}>-DZ</span>
          </span>
        </Link>

        {/* Desktop Links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '28px' }} className="hidden md:flex">
          {links.map(link => (
            <a
              key={link.label}
              href={link.href}
              style={{ color: 'rgba(255,255,255,0.8)', textDecoration: 'none', fontFamily: 'Outfit, sans-serif', fontWeight: 500, fontSize: '0.95rem', transition: 'color 0.2s' }}
              onMouseEnter={e => (e.currentTarget.style.color = '#F97316')}
              onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.8)')}
            >{link.label}</a>
          ))}
          {extraLinks.map(link => (
            <a key={link.href} href={link.href} style={{ color: 'rgba(255,255,255,0.65)', textDecoration: 'none', fontFamily: 'Outfit, sans-serif', fontWeight: 500, fontSize: '0.92rem', transition: 'color 0.2s' }}
              onMouseEnter={e => (e.currentTarget.style.color = '#F97316')}
              onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.65)')}
            >{link.label}</a>
          ))}
        </div>

        {/* CTA */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <LanguageToggle />
          <Link href="/track" style={{
            color: 'rgba(255,255,255,0.7)', textDecoration: 'none',
            fontFamily: 'Outfit, sans-serif', fontWeight: 500, fontSize: '0.9rem',
            padding: '8px 16px', borderRadius: '50px',
            border: '1px solid rgba(255,255,255,0.15)',
            transition: 'all 0.2s',
          }}
            onMouseEnter={(e) => { e.currentTarget.style.color = '#F97316'; e.currentTarget.style.borderColor = 'rgba(249,115,22,0.4)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = 'rgba(255,255,255,0.7)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)'; }}
          >
            {t('nav_track')}
          </Link>
          <Link href="/auth/login" style={{
            color: 'rgba(255,255,255,0.8)', textDecoration: 'none',
            fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.9rem',
            padding: '9px 18px', borderRadius: '50px',
            border: '1px solid rgba(255,255,255,0.2)', transition: 'all 0.2s',
          }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
          >
            {t('nav_sign_in')}
          </Link>
          <Link href="/auth/register" className="btn-primary" style={{ padding: '10px 20px', fontSize: '0.9rem' }}>
            {t('nav_get_started')}
          </Link>
          {/* Hamburger */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'white', display: 'none' }}
            className="block md:hidden"
          >
            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              {menuOpen
                ? <path d="M6 18L18 6M6 6l12 12"/>
                : <path d="M4 6h16M4 12h16M4 18h16"/>}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div style={{
          background: 'rgba(10,22,40,0.98)',
          padding: '20px 5%',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
        }}>
          {links.map(link => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              style={{
                color: 'white',
                textDecoration: 'none',
                fontFamily: 'Outfit, sans-serif',
                fontWeight: 600,
                fontSize: '1.1rem',
              }}
            >
              {link.label}
            </a>
          ))}
        </div>
      )}
    </nav>
  );
}
