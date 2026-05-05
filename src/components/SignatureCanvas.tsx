'use client';
import { useRef, useState } from 'react';

interface SignatureCanvasProps {
  onSave: (signatureDataUrl: string) => void;
  onCancel: () => void;
}

export default function SignatureCanvas({ onSave, onCancel }: SignatureCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);

  function getPos(e: React.MouseEvent | React.TouchEvent, canvas: HTMLCanvasElement) {
    const rect = canvas.getBoundingClientRect();
    if ('touches' in e) {
      return { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top };
    }
    return { x: (e as React.MouseEvent).clientX - rect.left, y: (e as React.MouseEvent).clientY - rect.top };
  }

  function startDraw(e: React.MouseEvent | React.TouchEvent) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pos = getPos(e, canvas);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    setIsDrawing(true);
    setHasSignature(true);
  }

  function draw(e: React.MouseEvent | React.TouchEvent) {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pos = getPos(e, canvas);
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#F97316';
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  }

  function stopDraw() { setIsDrawing(false); }

  function clearCanvas() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
  }

  function save() {
    const canvas = canvasRef.current;
    if (!canvas || !hasSignature) return;
    onSave(canvas.toDataURL('image/png'));
  }

  return (
    <div style={{ background: 'rgba(10,22,40,0.98)', border: '1px solid rgba(249,115,22,0.3)', borderRadius: '20px', padding: '24px', maxWidth: '420px', width: '100%' }}>
      <h3 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1.1rem', color: 'white', marginBottom: '6px' }}>✍️ Digital Signature</h3>
      <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.82rem', marginBottom: '16px' }}>Please sign below to confirm delivery receipt</p>

      <div style={{ border: '2px dashed rgba(249,115,22,0.4)', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', marginBottom: '14px', position: 'relative', overflow: 'hidden' }}>
        {!hasSignature && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
            <span style={{ color: 'rgba(255,255,255,0.18)', fontFamily: 'Outfit, sans-serif', fontSize: '0.85rem' }}>Sign here…</span>
          </div>
        )}
        <canvas
          ref={canvasRef}
          width={370}
          height={160}
          style={{ display: 'block', cursor: 'crosshair', touchAction: 'none', width: '100%' }}
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={stopDraw}
          onMouseLeave={stopDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={stopDraw}
        />
      </div>

      <div style={{ display: 'flex', gap: '10px' }}>
        <button onClick={clearCanvas} style={{ flex: 1, padding: '10px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.6)', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.88rem', cursor: 'pointer' }}>
          🗑 Clear
        </button>
        <button onClick={onCancel} style={{ flex: 1, padding: '10px', borderRadius: '12px', border: '1px solid rgba(239,68,68,0.3)', background: 'rgba(239,68,68,0.08)', color: '#FCA5A5', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.88rem', cursor: 'pointer' }}>
          Cancel
        </button>
        <button onClick={save} disabled={!hasSignature} style={{ flex: 1, padding: '10px', borderRadius: '12px', border: 'none', background: hasSignature ? 'linear-gradient(135deg, #F97316, #EA6B0A)' : 'rgba(255,255,255,0.08)', color: 'white', fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.88rem', cursor: hasSignature ? 'pointer' : 'not-allowed', opacity: hasSignature ? 1 : 0.5 }}>
          ✅ Confirm
        </button>
      </div>
    </div>
  );
}
