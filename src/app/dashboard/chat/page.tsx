'use client';
import { useEffect, useRef, useState } from 'react';
import { store, type Profile } from '@/lib/store';

type Message = {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  created_at: string;
};

// ── Local message helpers ──────────────────────────────────────
const MSG_KEY = 'fdz_messages';

function getMessages(): Message[] {
  if (typeof window === 'undefined') return [];
  try { return JSON.parse(localStorage.getItem(MSG_KEY) ?? '[]'); } catch { return []; }
}
function saveMessages(msgs: Message[]) {
  localStorage.setItem(MSG_KEY, JSON.stringify(msgs));
  window.dispatchEvent(new Event('fdz_chat_update'));
}
function uuid() { return Math.random().toString(36).slice(2) + Date.now().toString(36); }

function sendLocalMessage(senderId: string, receiverId: string, content: string): Message {
  const msg: Message = {
    id: uuid(),
    sender_id: senderId,
    receiver_id: receiverId,
    content,
    created_at: new Date().toISOString(),
  };
  saveMessages([...getMessages(), msg]);
  return msg;
}

function getConversation(userId: string, otherId: string): Message[] {
  return getMessages()
    .filter(m =>
      (m.sender_id === userId && m.receiver_id === otherId) ||
      (m.sender_id === otherId && m.receiver_id === userId)
    )
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
}
// ──────────────────────────────────────────────────────────────

export default function ChatPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [contacts, setContacts] = useState<Profile[]>([]);
  const [selectedUser, setSelectedUser] = useState<Profile | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMsg, setNewMsg] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load current user + contacts
  useEffect(() => {
    const raw = localStorage.getItem('fdz_current_user');
    if (!raw) return;
    const p: Profile = JSON.parse(raw);
    setProfile(p);

    // Contacts: company ↔ drivers, driver ↔ companies, admin ↔ all
    const allUsers = (() => {
      try { return JSON.parse(localStorage.getItem('fdz_users') ?? '[]') as Profile[]; } catch { return [] as Profile[]; }
    })();
    let filtered: Profile[];
    if (p.role === 'company') filtered = allUsers.filter(u => u.role === 'driver');
    else if (p.role === 'driver') filtered = allUsers.filter(u => u.role === 'company');
    else filtered = allUsers.filter(u => u.id !== p.id);
    setContacts(filtered);
  }, []);

  // Load messages for selected conversation
  useEffect(() => {
    if (!selectedUser || !profile) return;
    setMessages(getConversation(profile.id, selectedUser.id));
    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);

    // Listen for new messages from other tabs / components
    const handler = () => {
      setMessages(getConversation(profile.id, selectedUser.id));
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    };
    window.addEventListener('fdz_chat_update', handler);
    return () => window.removeEventListener('fdz_chat_update', handler);
  }, [selectedUser, profile]);

  function handleSend() {
    if (!newMsg.trim() || !profile || !selectedUser || sending) return;
    setSending(true);
    sendLocalMessage(profile.id, selectedUser.id, newMsg.trim());
    setNewMsg('');
    setSending(false);
  }

  function formatTime(ts: string) {
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  return (
    <div>
      <h1 style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 800, fontSize: '1.8rem', marginBottom: '8px' }}>💬 Chat</h1>
      <p className="dash-text-sub" style={{ fontSize: '0.92rem', marginBottom: '24px' }}>
        {profile?.role === 'company' ? 'Chat with your drivers' : profile?.role === 'driver' ? 'Chat with companies' : 'Chat with all users'}
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '16px', height: 'calc(100vh - 220px)', minHeight: '500px' }}>
        {/* Contacts sidebar */}
        <div className="dash-card" style={{ borderRadius: '18px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <div className="dash-border-b" style={{ padding: '16px', fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            <span className="dash-text-muted">Contacts ({contacts.length})</span>
          </div>
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {contacts.length === 0 ? (
              <div className="dash-text-faint" style={{ padding: '32px 16px', textAlign: 'center', fontSize: '0.85rem' }}>
                No contacts available yet
              </div>
            ) : contacts.map(c => (
              <div key={c.id} onClick={() => setSelectedUser(c)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 16px',
                  cursor: 'pointer', borderBottom: '1px solid var(--dash-border-soft)',
                  background: selectedUser?.id === c.id ? 'rgba(249,115,22,0.1)' : 'transparent',
                  transition: 'background 0.2s',
                }}
                onMouseEnter={e => { if (selectedUser?.id !== c.id) (e.currentTarget as HTMLElement).style.background = 'var(--dash-card-hover)'; }}
                onMouseLeave={e => { if (selectedUser?.id !== c.id) (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
              >
                <div style={{ width: '38px', height: '38px', background: 'linear-gradient(135deg, #F97316, #EA6B0A)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Outfit, sans-serif', fontWeight: 800, color: 'white', fontSize: '1rem', flexShrink: 0 }}>
                  {c.full_name?.[0]?.toUpperCase()}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 600, fontSize: '0.88rem', color: selectedUser?.id === c.id ? '#F97316' : 'var(--dash-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.full_name}</div>
                  <div className="dash-text-faint" style={{ fontSize: '0.75rem' }}>{c.role === 'driver' ? `🚚 ${c.vehicle_type ?? 'Driver'}` : `🏢 ${c.company_name ?? 'Company'}`}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chat window */}
        <div className="dash-card" style={{ borderRadius: '18px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {!selectedUser ? (
            <div className="dash-text-faint" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
              <div style={{ fontSize: '3.5rem' }}>💬</div>
              <p style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1rem' }}>Select a contact to start chatting</p>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="dash-border-b" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', background: 'linear-gradient(135deg, #F97316, #EA6B0A)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Outfit, sans-serif', fontWeight: 800, color: 'white', fontSize: '1rem' }}>
                  {selectedUser.full_name?.[0]?.toUpperCase()}
                </div>
                <div>
                  <div className="dash-text" style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, fontSize: '1rem' }}>{selectedUser.full_name}</div>
                  <div className="dash-text-faint" style={{ fontSize: '0.78rem' }}>{selectedUser.role === 'driver' ? `🚚 ${selectedUser.vehicle_type ?? 'Driver'}` : `🏢 ${selectedUser.company_name ?? 'Company'}`}</div>
                </div>
                <div style={{ marginLeft: 'auto', width: '8px', height: '8px', background: '#22C55E', borderRadius: '50%' }} />
              </div>

              {/* Messages */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {messages.length === 0 && (
                  <div className="dash-text-faint" style={{ textAlign: 'center', fontSize: '0.85rem', padding: '32px 0' }}>
                    No messages yet. Say hello! 👋
                  </div>
                )}
                {messages.map(msg => {
                  const isMine = msg.sender_id === profile?.id;
                  return (
                    <div key={msg.id} style={{ display: 'flex', justifyContent: isMine ? 'flex-end' : 'flex-start' }}>
                      <div style={{
                        maxWidth: '70%', padding: '10px 14px', borderRadius: isMine ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                        background: isMine ? 'linear-gradient(135deg, #F97316, #EA6B0A)' : 'var(--dash-input-bg)',
                        color: isMine ? 'white' : 'var(--dash-text)',
                        border: isMine ? 'none' : '1px solid var(--dash-border)',
                        fontSize: '0.9rem', fontFamily: 'Inter, sans-serif', lineHeight: 1.5,
                      }}>
                        {msg.content}
                        <div style={{ fontSize: '0.7rem', opacity: 0.6, marginTop: '4px', textAlign: 'right' }}>{formatTime(msg.created_at)}</div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div style={{ padding: '16px 20px', borderTop: '1px solid var(--dash-border-soft)', display: 'flex', gap: '10px' }}>
                <input
                  value={newMsg}
                  onChange={e => setNewMsg(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
                  placeholder="Type a message…"
                  className="dash-input"
                  style={{ flex: 1, padding: '12px 18px', fontSize: '0.92rem', borderRadius: '50px' }}
                />
                <button onClick={handleSend} disabled={sending || !newMsg.trim()}
                  style={{ width: '46px', height: '46px', background: newMsg.trim() ? 'linear-gradient(135deg, #F97316, #EA6B0A)' : 'var(--dash-input-bg)', border: '1px solid var(--dash-border)', borderRadius: '50%', color: newMsg.trim() ? 'white' : 'var(--dash-text-faint)', cursor: newMsg.trim() ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s', flexShrink: 0 }}>
                  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
