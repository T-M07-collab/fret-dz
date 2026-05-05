'use client';
import { useState } from 'react';
import { auth } from '@/lib/auth';
import { submitRating } from '@/lib/db';

type Props = {
  shipmentId: number;
  driverId: string;
  onSubmitted?: () => void;
};

export default function RatingWidget({ shipmentId, driverId, onSubmitted }: Props) {
  const [score, setScore] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const LABELS = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];
  const COLORS = ['', '#EF4444', '#F97316', '#EAB308', '#60A5FA', '#22C55E'];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (score === 0) { setError('Please select a star rating.'); return; }
    setLoading(true); setError('');
    const profile = await auth.getCurrentUser();
    if (!profile) { setError('You must be logged in.'); setLoading(false); return; }

    try {
      await submitRating({
        shipment_id: shipmentId,
        driver_id: driverId,
        company_id: profile.id,
        score,
        comment: comment.trim() || undefined,
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save rating.');
      setLoading(false);
      return;
    }
    setSubmitted(true); setLoading(false);
    onSubmitted?.();
  }

  if (submitted) return (
    <div style={{ textAlign: 'center', padding: '20px' }}>
      <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>⭐</div>
      <div style={{ color: '#22C55E', fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1rem' }}>Thank you for your rating!</div>
    </div>
  );

  return (
    <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '22px' }}>
      <h3 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, color: 'white', fontSize: '0.95rem', marginBottom: '6px' }}>⭐ Rate this delivery</h3>
      <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem', marginBottom: '16px', fontFamily: 'Outfit, sans-serif' }}>Help others by rating your driver&apos;s performance</p>

      {error && (
        <div style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '10px', padding: '10px 14px', marginBottom: '14px', color: '#FCA5A5', fontSize: '0.83rem' }}>{error}</div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {/* Stars */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {[1,2,3,4,5].map(star => (
            <button
              key={star}
              type="button"
              onClick={() => setScore(star)}
              onMouseEnter={() => setHovered(star)}
              onMouseLeave={() => setHovered(0)}
              style={{
                background: 'none', border: 'none', cursor: 'pointer', padding: '2px',
                fontSize: '2rem', transition: 'transform 0.15s',
                transform: (hovered || score) >= star ? 'scale(1.2)' : 'scale(1)',
                filter: (hovered || score) >= star ? 'none' : 'grayscale(100%) opacity(0.3)',
              }}
            >
              ⭐
            </button>
          ))}
          {(hovered || score) > 0 && (
            <span style={{ color: COLORS[hovered || score], fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.88rem', marginLeft: '6px' }}>
              {LABELS[hovered || score]}
            </span>
          )}
        </div>

        {/* Comment */}
        <div>
          <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.78rem', fontFamily: 'Outfit, sans-serif', display: 'block', marginBottom: '6px' }}>Comment (optional)</label>
          <textarea
            value={comment}
            onChange={e => setComment(e.target.value)}
            placeholder="Fast and professional delivery…"
            rows={2}
            style={{
              width: '100%', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '10px', padding: '10px 13px', color: 'white', fontSize: '0.85rem',
              outline: 'none', fontFamily: 'Inter, sans-serif', resize: 'vertical',
            }}
            onFocus={e => (e.currentTarget.style.borderColor = '#F97316')}
            onBlur={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)')}
          />
        </div>

        <button type="submit" disabled={loading || score === 0} style={{
          background: score > 0 ? 'linear-gradient(135deg, #F97316, #EA6B0A)' : 'rgba(255,255,255,0.08)',
          color: score > 0 ? 'white' : 'rgba(255,255,255,0.3)',
          border: 'none', borderRadius: '50px', padding: '11px 22px',
          fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.9rem',
          cursor: score > 0 ? 'pointer' : 'not-allowed', transition: 'all 0.2s',
          opacity: loading ? 0.6 : 1, alignSelf: 'flex-start',
        }}>
          {loading ? 'Submitting…' : '⭐ Submit Rating'}
        </button>
      </form>
    </div>
  );
}
