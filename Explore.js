import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const topics = [
  { icon: '💻', label: 'Web Dev', tag: 'webdev' },
  { icon: '🗄️', label: 'Backend', tag: 'backend' },
  { icon: '📱', label: 'Mobile', tag: 'mobile' },
  { icon: '🔐', label: 'Security', tag: 'security' },
  { icon: '🤖', label: 'AI & ML', tag: 'ai' },
  { icon: '☁️', label: 'DevOps', tag: 'devops' },
  { icon: '🎨', label: 'Design', tag: 'design' },
  { icon: '🔧', label: 'Tools', tag: 'tools' },
];

export default function Explore() {
  const [query, setQuery] = useState('');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (query.trim().length > 1) {
      setLoading(true);
      axios.get(`/api/users/search?q=${query}`)
        .then(r => setUsers(r.data))
        .finally(() => setLoading(false));
    } else {
      setUsers([]);
    }
  }, [query]);

  return (
    <div>
      <div className="page-topbar"><h1 className="page-title">Explore</h1></div>

      <div className="search-input" style={{ marginBottom: 20, width: '100%', background: 'white', borderRadius: 12, padding: '10px 16px' }}>
        <span>🔍</span>
        <input placeholder="Search people…" value={query} onChange={e => setQuery(e.target.value)} style={{ width: '100%' }} />
      </div>

      {loading && <div className="spinner-wrap"><div className="spinner"></div></div>}

      {users.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 10, color: 'var(--text-muted)' }}>People</div>
          {users.map(u => (
            <div key={u._id} className="card" style={{ padding: '12px 16px', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 12 }}>
              <div className="avatar avatar-md">{u.name?.slice(0, 2).toUpperCase()}</div>
              <div style={{ flex: 1 }}>
                <Link to={`/profile/${u.username}`} style={{ fontWeight: 600, color: 'var(--text)', textDecoration: 'none' }}>{u.name}</Link>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>@{u.username}</div>
                {u.bio && <div style={{ fontSize: 13, marginTop: 4 }}>{u.bio}</div>}
              </div>
            </div>
          ))}
        </div>
      )}

      <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12, color: 'var(--text-muted)' }}>Browse topics</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 12 }}>
        {topics.map(t => (
          <div key={t.tag} className="card" style={{ padding: '16px', cursor: 'pointer', textAlign: 'center', transition: 'border-color 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
            onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>{t.icon}</div>
            <div style={{ fontWeight: 600, fontSize: 14 }}>{t.label}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>#{t.tag}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
