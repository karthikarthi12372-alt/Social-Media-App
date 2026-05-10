import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';

function timeAgo(date) {
  const d = new Date(date);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function Messages() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [typing, setTyping] = useState(false);
  const socketRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    socketRef.current = io('http://localhost:5000');
    socketRef.current.emit('user_online', user._id);
    socketRef.current.on('receive_message', (msg) => {
      setMessages(prev => [...prev, msg]);
    });
    socketRef.current.on('typing', () => {
      setTyping(true);
      setTimeout(() => setTyping(false), 2000);
    });
    axios.get('/api/messages').then(r => setConversations(r.data));
    return () => socketRef.current.disconnect();
  }, [user._id]);

  useEffect(() => {
    if (activeConv) {
      axios.get(`/api/messages/${activeConv.partner._id}`).then(r => setMessages(r.data));
    }
  }, [activeConv]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (search.trim().length > 1) {
      axios.get(`/api/users/search?q=${search}`).then(r => setSearchResults(r.data));
    } else {
      setSearchResults([]);
    }
  }, [search]);

  const sendMessage = async () => {
    if (!text.trim() || !activeConv) return;
    const msg = await axios.post('/api/messages', { receiverId: activeConv.partner._id, text });
    setMessages(prev => [...prev, msg.data]);
    socketRef.current.emit('send_message', { ...msg.data, receiverId: activeConv.partner._id });
    setText('');
  };

  const handleTyping = () => {
    if (activeConv) socketRef.current.emit('typing', { receiverId: activeConv.partner._id, senderId: user._id });
  };

  const startConv = (partner) => {
    setActiveConv({ partner });
    setSearch('');
    setSearchResults([]);
  };

  return (
    <div>
      <div className="page-topbar"><h1 className="page-title">Messages</h1></div>
      <div className="messages-page">
        {/* Conversations */}
        <div className="conversations-list">
          <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--border)' }}>
            <input style={{ width: '100%', border: '1px solid var(--border)', borderRadius: 20, padding: '6px 12px', fontSize: 13, outline: 'none', fontFamily: 'inherit' }}
              placeholder="Search users…" value={search} onChange={e => setSearch(e.target.value)} />
            {searchResults.map(u => (
              <div key={u._id} className="conversation-item" onClick={() => startConv(u)}>
                <div className="avatar avatar-sm">{u.name?.slice(0, 2).toUpperCase()}</div>
                <div><div style={{ fontSize: 13, fontWeight: 600 }}>{u.name}</div><div style={{ fontSize: 11, color: 'var(--text-muted)' }}>@{u.username}</div></div>
              </div>
            ))}
          </div>
          {conversations.map((c, i) => (
            <div key={i} className={`conversation-item${activeConv?.partner._id === c.partner._id ? ' active' : ''}`}
              onClick={() => setActiveConv(c)}>
              <div className="avatar avatar-sm">{c.partner.name?.slice(0, 2).toUpperCase()}</div>
              <div style={{ flex: 1, overflow: 'hidden' }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{c.partner.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.lastMessage?.text}</div>
              </div>
            </div>
          ))}
          {conversations.length === 0 && <div style={{ padding: '20px', color: 'var(--text-muted)', fontSize: 13, textAlign: 'center' }}>Search for users to start chatting</div>}
        </div>

        {/* Chat */}
        {activeConv ? (
          <div className="chat-window">
            <div className="chat-header">
              <div className="avatar avatar-sm">{activeConv.partner.name?.slice(0, 2).toUpperCase()}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{activeConv.partner.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>@{activeConv.partner.username}</div>
              </div>
              <div className="online-dot"></div>
            </div>
            <div className="chat-body">
              {messages.map((m, i) => {
                const mine = m.sender?._id === user._id || m.sender === user._id;
                return (
                  <div key={i} className={`bubble-wrap${mine ? ' mine' : ''}`}>
                    <div>
                      <div className="bubble">{m.text}</div>
                      <div className="bubble-time">{timeAgo(m.createdAt)}</div>
                    </div>
                  </div>
                );
              })}
              {typing && (
                <div className="bubble-wrap">
                  <div className="bubble" style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontSize: 13 }}>typing…</div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>
            <div className="chat-input-bar">
              <input placeholder="Type a message…" value={text} onChange={e => { setText(e.target.value); handleTyping(); }}
                onKeyDown={e => e.key === 'Enter' && sendMessage()} />
              <button className="btn btn-primary btn-sm" onClick={sendMessage}>Send</button>
            </div>
          </div>
        ) : (
          <div className="chat-window" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="empty-state">
              <div style={{ fontSize: 40, marginBottom: 12 }}>💬</div>
              <div style={{ fontWeight: 600, marginBottom: 6 }}>Your messages</div>
              <div className="text-muted">Search for a user to start a conversation</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
