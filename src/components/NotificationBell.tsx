'use client';
import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { getNotifications, markNotificationsRead } from '@/lib/db';
import { type Notification } from '@/lib/supabase';

export default function NotificationBell({ userId }: { userId: string }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  async function refresh() {
    const data = await getNotifications(userId);
    setNotifications(data);
  }

  useEffect(() => {
    refresh();

    // Supabase Realtime — subscribe to new notifications for this user
    const channel = supabase
      .channel(`notifications:${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`,
        },
        () => refresh()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const unread = notifications.filter(n => !n.read).length;

  async function handleMarkAllRead() {
    await markNotificationsRead(userId);
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }

  function timeAgo(ts?: string) {
    if (!ts) return '';
    const diff = Date.now() - new Date(ts).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'Just now';
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  }

  const TYPE_ICON: Record<string, string> = {
    status_update: '🚚', new_order: '📦', payment: '💳',
    shipment_accepted: '✅', delivered: '🎉', cancelled: '❌', default: '🔔',
  };

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        onClick={() => { setOpen(!open); if (!open && unread > 0) handleMarkAllRead(); }}
        style={{
          position: 'relative', background: 'rgba(255,255,255,0.06)',
          border: '1px solid rgba(255,255,255,0.12)', borderRadius: '12px',
          padding: '9px 12px', cursor: 'pointer', color: 'white',
          display: 'flex', alignItems: 'center', gap: '6px', transition: 'all 0.2s',
        }}
        onMouseEnter={e => (e.currentTarget.style.borderColor = '#F97316')}
        onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)')}
      >
        <span style={{ fontSize: '1.2rem' }}>🔔</span>
        {unread > 0 && (
          <span style={{
            position: 'absolute', top: '-6px', right: '-6px',
            background: '#EF4444', color: 'white', borderRadius: '50%',
            minWidth: '18px', height: '18px', fontSize: '0.68rem',
            fontFamily: 'Outfit, sans-serif', fontWeight: 700,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '2px solid #060E1A', animation: 'pulse 2s infinite',
          }}>
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 10px)', right: 0,
          width: '340px', background: '#0A1628',
          border: '1px solid rgba(249,115,22,0.2)',
          borderRadius: '16px', boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
          zIndex: 500, overflow: 'hidden',
        }}>
          <div style={{ padding: '16px 18px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'white', fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.95rem' }}>
              Notifications {unread > 0 && <span style={{ color: '#F97316' }}>({unread})</span>}
            </span>
            {unread > 0 && (
              <button onClick={handleMarkAllRead} style={{ background: 'none', border: 'none', color: '#F97316', cursor: 'pointer', fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.78rem' }}>
                Mark all read
              </button>
            )}
          </div>

          <div style={{ maxHeight: '380px', overflowY: 'auto' }}>
            {notifications.length === 0 ? (
              <div style={{ padding: '32px', textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontFamily: 'Outfit, sans-serif' }}>
                No notifications yet
              </div>
            ) : (
              notifications.map(n => (
                <div key={n.id} style={{
                  padding: '13px 18px', borderBottom: '1px solid rgba(255,255,255,0.04)',
                  background: n.read ? 'transparent' : 'rgba(249,115,22,0.05)',
                  display: 'flex', gap: '12px', alignItems: 'flex-start', transition: 'background 0.2s',
                }}>
                  <span style={{ fontSize: '1.2rem', flexShrink: 0, marginTop: '1px' }}>
                    {TYPE_ICON[n.type] ?? TYPE_ICON.default}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ color: n.read ? 'rgba(255,255,255,0.7)' : 'white', fontSize: '0.85rem', lineHeight: 1.5, fontFamily: 'Inter, sans-serif' }}>
                      {n.message}
                    </div>
                    <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.72rem', marginTop: '4px', fontFamily: 'Outfit, sans-serif' }}>
                      {timeAgo(n.created_at)}
                    </div>
                  </div>
                  {!n.read && <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#F97316', flexShrink: 0, marginTop: '6px' }} />}
                </div>
              ))
            )}
          </div>
        </div>
      )}
      <style>{`@keyframes pulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.15)} }`}</style>
    </div>
  );
}
