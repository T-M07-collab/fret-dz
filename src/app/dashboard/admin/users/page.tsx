'use client';
import { useEffect, useState } from 'react';
import { getAllProfiles, updateProfile } from '@/lib/db';
import { store } from '@/lib/store';
import { supabase, type Profile } from '@/lib/supabase';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => { loadUsers(); }, []);

  async function loadUsers() {
    setLoading(true);
    
    // Check if this is a demo admin user
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (authUser?.email === 'admin@demo.dz') {
      // Return demo users for admin dashboard
      const demoUsers = [
        store.getUserByEmail('company@demo.dz'),
        store.getUserByEmail('driver@demo.dz'),
        store.getUserByEmail('admin@demo.dz'),
      ].filter(Boolean) as Profile[];
      setUsers(demoUsers.sort((a, b) => new Date(b.created_at ?? 0).getTime() - new Date(a.created_at ?? 0).getTime()));
      setLoading(false);
      return;
    }
    
    const data = await getAllProfiles();
    setUsers(data.sort((a, b) => new Date(b.created_at ?? 0).getTime() - new Date(a.created_at ?? 0).getTime()));
    setLoading(false);
  }

  async function toggleVerify(userId: string, current: boolean) {
    setActionLoading(userId);
    
    // Check if this is a demo admin user
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (authUser?.email === 'admin@demo.dz') {
      // For demo users, just update local state
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, verified: !current } : u));
      setActionLoading(null);
      return;
    }
    
    await updateProfile(userId, { verified: !current });
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, verified: !current } : u));
    setActionLoading(null);
  }

  const filtered = users.filter(u => {
    const matchRole = filter === 'all' || u.role === filter;
    const matchSearch = !search ||
      u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      u.company_name?.toLowerCase().includes(search.toLowerCase()) ||
      u.phone?.includes(search);
    return matchRole && matchSearch;
  });

  const ROLE_ICON: Record<string, string> = { company: '🏢', driver: '🚚', admin: '🛡️' };

  return (
    <div>
      <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.8rem', marginBottom: '4px' }}>User Management</h1>
          <p className="dash-text-sub" style={{ fontSize: '0.92rem' }}>{users.length} total users</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          {[
            { role: 'all', label: 'All', count: users.length },
            { role: 'company', label: '🏢 Companies', count: users.filter(u => u.role === 'company').length },
            { role: 'driver', label: '🚚 Drivers', count: users.filter(u => u.role === 'driver').length },
          ].map(f => (
            <button key={f.role} onClick={() => setFilter(f.role)} style={{
              padding: '8px 16px', borderRadius: '50px',
              border: `1px solid ${filter === f.role ? 'rgba(249,115,22,0.5)' : 'var(--dash-border)'}`,
              background: filter === f.role ? 'rgba(249,115,22,0.15)' : 'transparent',
              color: filter === f.role ? '#F97316' : 'var(--dash-text-muted)',
              fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.82rem', cursor: 'pointer',
            }}>
              {f.label} ({f.count})
            </button>
          ))}
        </div>
      </div>

      {/* Search */}
      <div style={{ marginBottom: '16px' }}>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="🔍 Search by name, company, phone…"
          className="dash-input"
          style={{ width: '100%', maxWidth: '360px', padding: '10px 16px', fontSize: '0.9rem', borderRadius: '12px' }}
        />
      </div>

      {/* User table */}
      <div className="dash-card" style={{ overflow: 'hidden' }}>
        <div className="dash-border-b" style={{ padding: '14px 24px', display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: '8px' }}>
          {['User', 'Role', 'Status', 'Actions'].map(h => (
            <div key={h} className="dash-text-faint" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</div>
          ))}
        </div>

        {loading ? (
          <div className="dash-text-faint" style={{ padding: '48px', textAlign: 'center' }}>Loading…</div>
        ) : filtered.length === 0 ? (
          <div className="dash-text-faint" style={{ padding: '48px', textAlign: 'center' }}>No users found</div>
        ) : filtered.map(u => (
          <div key={u.id} style={{
            display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: '8px', alignItems: 'center',
            padding: '14px 24px', borderBottom: '1px solid var(--dash-border-soft)',
            transition: 'background 0.2s',
          }}
            onMouseEnter={e => (e.currentTarget.style.background = 'var(--dash-row-hover)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '38px', height: '38px', background: 'linear-gradient(135deg, #F97316, #EA6B0A)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Outfit, sans-serif', fontWeight: 800, color: 'white', fontSize: '0.95rem', flexShrink: 0 }}>
                {u.full_name?.[0]?.toUpperCase() ?? '?'}
              </div>
              <div>
                <div className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.88rem' }}>{u.full_name}</div>
                <div className="dash-text-faint" style={{ fontSize: '0.75rem' }}>{u.company_name ?? u.vehicle_type ?? u.phone ?? '—'}</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}>
              <span>{ROLE_ICON[u.role]}</span>
              <span className="dash-text-muted" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 500 }}>{u.role.charAt(0).toUpperCase() + u.role.slice(1)}</span>
            </div>

            <div>
              <span style={{
                background: u.verified ? 'rgba(34,197,94,0.15)' : 'rgba(249,115,22,0.15)',
                color: u.verified ? '#22C55E' : '#F97316',
                border: `1px solid ${u.verified ? 'rgba(34,197,94,0.3)' : 'rgba(249,115,22,0.3)'}`,
                borderRadius: '50px', padding: '4px 12px', fontSize: '0.75rem', fontFamily: 'Outfit, sans-serif', fontWeight: 700,
              }}>
                {u.verified ? '✓ Verified' : '⏳ Pending'}
              </span>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => toggleVerify(u.id, u.verified)}
                disabled={actionLoading === u.id}
                style={{
                  padding: '6px 14px', borderRadius: '50px', border: 'none', fontSize: '0.78rem', cursor: 'pointer', fontFamily: 'Outfit, sans-serif', fontWeight: 600,
                  background: u.verified ? 'rgba(239,68,68,0.12)' : 'rgba(34,197,94,0.12)',
                  color: u.verified ? '#EF4444' : '#22C55E',
                  opacity: actionLoading === u.id ? 0.6 : 1,
                }}
              >
                {actionLoading === u.id ? '…' : u.verified ? 'Revoke' : 'Verify'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
