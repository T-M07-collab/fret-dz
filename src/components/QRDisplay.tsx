'use client';
import QRCode from 'react-qr-code';
import { useRef } from 'react';

type Props = {
  trackingCode: string;
  size?: number;
};

export default function QRDisplay({ trackingCode, size = 200 }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const trackingUrl = `${typeof window !== 'undefined' ? window.location.origin : 'https://fret-dz.com'}/track?code=${trackingCode}`;

  function downloadQR() {
    const svg = ref.current?.querySelector('svg');
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([svgData], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${trackingCode}-qr.svg`; a.click();
    URL.revokeObjectURL(url);
  }

  function printQR() { window.print(); }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
      <div ref={ref} style={{
        background: 'white', padding: '20px', borderRadius: '16px',
        boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px',
      }}>
        <QRCode value={trackingUrl} size={size} fgColor="#0A1628" bgColor="white" />
        <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '0.82rem', color: '#0A1628', letterSpacing: '1px', textAlign: 'center' }}>
          {trackingCode}
        </div>
        <div style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.65rem', color: '#64748B', textAlign: 'center' }}>
          FRET-DZ · Scan to track
        </div>
      </div>

      <div style={{ display: 'flex', gap: '10px' }}>
        <button onClick={downloadQR} style={{
          background: 'rgba(249,115,22,0.15)', border: '1px solid rgba(249,115,22,0.3)',
          borderRadius: '10px', padding: '9px 16px', color: '#F97316',
          fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.82rem',
          cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px',
        }}>
          ⬇️ Download SVG
        </button>
        <button onClick={printQR} style={{
          background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: '10px', padding: '9px 16px', color: 'white',
          fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.82rem',
          cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px',
        }}>
          🖨️ Print
        </button>
      </div>
    </div>
  );
}
