'use client';
import { useState } from 'react';

type Complaint = {
  id: number;
  company_name: string;
  tracking_code: string;
  subject: string;
  description: string;
  status: 'open' | 'in_review' | 'resolved';
  created_at: string;
};

const MOCK_COMPLAINTS: Complaint[] = [
  { id: 1, company_name: 'Atlas Electronics SARL', tracking_code: 'FDZ-2025-000001', subject: 'Package damaged on arrival', description: 'The electronics shipment arrived with visible damage to 2 out of 3 boxes. Need compensation.', status: 'open', created_at: new Date().toISOString() },
  { id: 2, company_name: 'Batimat Constructions', tracking_code: 'FDZ-2025-000012', subject: 'Delivery was 3 days late', description: 'Estimated delivery was March 15 but arrived March 18. This caused production delays.', status: 'in_review', created_at: new Date(Date.now() - 86400000 * 2).toISOString() },
  { id: 3, company_name: 'Sahara Food Co.', tracking_code: 'FDZ-2025-000034', subject: 'Wrong delivery address', description: 'Driver delivered to wrong location. Items were recovered but caused delay.', status: 'resolved', created_at: new Date(Date.now() - 86400000 * 5).toISOString() },
];

const STATUS_COLORS = { open: '#EF4444', in_review: '#F97316', resolved: '#22C55E' };
const STATUS_LABELS = { open: 'Open', in_review: 'In Review', resolved: 'Resolved' };

export default function AdminComplaintsPage() {
  const [complaints, setComplaints] = useState<Complaint[]>(MOCK_COMPLAINTS);
  const [filter, setFilter] = useState<'all' | 'open' | 'in_review' | 'resolved'>('all');
  const [selected, setSelected] = useState<Complaint | null>(null);

  function updateStatus(id: number, status: Complaint['status']) {
    setComplaints(prev => prev.map(c => c.id === id ? { ...c, status } : c));
    if (selected?.id === id) setSelected(prev => prev ? { ...prev, status } : null);
  }

  const filtered = filter === 'all' ? complaints : complaints.filter(c => c.status === filter);

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.8rem', marginBottom: '6px' }}>Complaints &amp; Disputes</h1>
        <p className="dash-text-muted" style={{ fontSize: '0.9rem' }}>
          {complaints.filter(c => c.status === 'open').length} open · {complaints.filter(c => c.status === 'in_review').length} in review
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px', marginBottom: '24px' }}>
        {[
          { label: 'Open', count: complaints.filter(c => c.status === 'open').length, color: '#EF4444' },
          { label: 'In Review', count: complaints.filter(c => c.status === 'in_review').length, color: '#F97316' },
          { label: 'Resolved', count: complaints.filter(c => c.status === 'resolved').length, color: '#22C55E' },
        ].map(s => (
          <div key={s.label} className="dash-card" style={{ padding: '18px 20px', borderLeft: `3px solid ${s.color}` }}>
            <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.6rem', color: s.color }}>{s.count}</div>
            <div className="dash-text-muted" style={{ fontSize: '0.82rem', marginTop: '4px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '18px' }}>
        {(['all', 'open', 'in_review', 'resolved'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            background: filter === f ? 'rgba(249,115,22,0.15)' : 'var(--dash-card)',
            border: `1px solid ${filter === f ? 'rgba(249,115,22,0.4)' : 'var(--dash-border)'}`,
            borderRadius: '50px', padding: '7px 16px', cursor: 'pointer',
            color: filter === f ? '#F97316' : 'var(--dash-text-muted)',
            fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.82rem',
          }}>
            {f === 'all' ? 'All' : STATUS_LABELS[f]} ({f === 'all' ? complaints.length : complaints.filter(c => c.status === f).length})
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 380px' : '1fr', gap: '18px', alignItems: 'start' }}>
        {/* List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {filtered.map(c => (
            <div
              key={c.id}
              onClick={() => setSelected(selected?.id === c.id ? null : c)}
              className="dash-card"
              style={{
                padding: '18px 22px', cursor: 'pointer', transition: 'all 0.2s',
                border: `1px solid ${selected?.id === c.id ? 'rgba(249,115,22,0.4)' : 'var(--dash-border)'}`,
                background: selected?.id === c.id ? 'rgba(249,115,22,0.06)' : 'var(--dash-card)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px', flexWrap: 'wrap' }}>
                    <span style={{ color: '#F97316', fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.82rem' }}>{c.tracking_code}</span>
                    <span style={{ background: `${STATUS_COLORS[c.status]}15`, color: STATUS_COLORS[c.status], border: `1px solid ${STATUS_COLORS[c.status]}35`, borderRadius: '50px', padding: '2px 10px', fontSize: '0.7rem', fontFamily: 'Outfit, sans-serif', fontWeight: 700 }}>
                      {STATUS_LABELS[c.status]}
                    </span>
                  </div>
                  <div className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.95rem', marginBottom: '4px' }}>{c.subject}</div>
                  <div className="dash-text-muted" style={{ fontSize: '0.82rem' }}>{c.company_name}</div>
                </div>
                <div className="dash-text-faint" style={{ fontSize: '0.75rem', flexShrink: 0, fontFamily: 'Outfit, sans-serif' }}>
                  {new Date(c.created_at).toLocaleDateString('fr-DZ')}
                </div>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="dash-card" style={{ padding: '48px', textAlign: 'center' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>✅</div>
              <p className="dash-text-muted" style={{ fontFamily: 'Outfit, sans-serif' }}>No complaints in this category</p>
            </div>
          )}
        </div>

        {/* Detail panel */}
        {selected && (
          <div className="dash-card" style={{ padding: '24px', position: 'sticky', top: '84px', border: '1px solid rgba(249,115,22,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h3 className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1rem' }}>Complaint #{selected.id}</h3>
              <button onClick={() => setSelected(null)} className="dash-text-faint" style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }}>✕</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
              {[
                { label: 'Company', value: selected.company_name },
                { label: 'Tracking Code', value: selected.tracking_code },
                { label: 'Subject', value: selected.subject },
                { label: 'Date', value: new Date(selected.created_at).toLocaleDateString('fr-DZ') },
              ].map(row => (
                <div key={row.label}>
                  <div className="dash-text-faint" style={{ fontSize: '0.75rem', fontFamily: 'Outfit, sans-serif', marginBottom: '3px' }}>{row.label}</div>
                  <div className="dash-text" style={{ fontSize: '0.88rem', fontFamily: 'Outfit, sans-serif', fontWeight: 500 }}>{row.value}</div>
                </div>
              ))}
              <div>
                <div className="dash-text-faint" style={{ fontSize: '0.75rem', fontFamily: 'Outfit, sans-serif', marginBottom: '5px' }}>Description</div>
                <div className="dash-text-muted" style={{ fontSize: '0.85rem', lineHeight: 1.6, background: 'var(--dash-input-bg)', borderRadius: '10px', padding: '12px' }}>{selected.description}</div>
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--dash-border-soft)', paddingTop: '16px' }}>
              <div className="dash-text-faint" style={{ fontSize: '0.78rem', fontFamily: 'Outfit, sans-serif', marginBottom: '10px' }}>Update Status</div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {(['open', 'in_review', 'resolved'] as const).map(s => (
                  <button key={s} onClick={() => updateStatus(selected.id, s)} style={{
                    background: selected.status === s ? `${STATUS_COLORS[s]}20` : 'var(--dash-input-bg)',
                    border: `1px solid ${selected.status === s ? STATUS_COLORS[s] : 'var(--dash-border)'}`,
                    borderRadius: '8px', padding: '7px 14px', cursor: 'pointer',
                    color: selected.status === s ? STATUS_COLORS[s] : 'var(--dash-text-muted)',
                    fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.78rem', transition: 'all 0.2s',
                  }}>
                    {STATUS_LABELS[s]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
