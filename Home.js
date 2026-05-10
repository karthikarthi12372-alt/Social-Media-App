import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

function timeAgo(date) {
  const diff = (Date.now() - new Date(date)) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}d`;
}

function PostCard({ post, currentUser, onLike, onDelete }) {
  const [showComment, setShowComment] = useState(false);
  const [comment, setComment] = useState('');
  const [comments, setComments] = useState(post.comments || []);
  const initials = post.user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const liked = post.likes?.includes(currentUser?._id);

  const submitComment = async () => {
    if (!comment.trim()) return;
    try {
      const res = await axios.post(`/api/posts/${post._id}/comment`, { text: comment });
      setComments(res.data);
      setComment('');
    } catch {}
  };

  return (
    <div className="post">
      <div className="post-header">
        <Link to={`/profile/${post.user?.username}`} style={{ textDecoration: 'none' }}>
          <div className="avatar avatar-md">{initials}</div>
        </Link>
        <div style={{ flex: 1 }}>
          <Link to={`/profile/${post.user?.username}`} style={{ fontWeight: 600, color: 'var(--text)', textDecoration: 'none', fontSize: 14 }}>{post.user?.name}</Link>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>@{post.user?.username} · {timeAgo(post.createdAt)}</div>
        </div>
        {post.user?._id === currentUser?._id && (
          <button onClick={() => onDelete(post._id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-hint)', fontSize: 18 }}>🗑</button>
        )}
      </div>
      <div className="post-body">{post.text}</div>
      {post.tags?.map(t => <span key={t} className="post-tag">#{t} </span>)}
      <div className="post-actions" style={{ marginTop: 8 }}>
        <button className={`action-btn${liked ? ' liked' : ''}`} onClick={() => onLike(post._id)}>
          ❤️ {post.likes?.length || 0}
        </button>
        <button className="action-btn" onClick={() => setShowComment(!showComment)}>
          💬 {comments.length}
        </button>
        <button className="action-btn">🔁 Share</button>
      </div>
      {showComment && (
        <div style={{ marginTop: 12, borderTop: '1px solid var(--border)', paddingTop: 12 }}>
          {comments.map((c, i) => (
            <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
              <div className="avatar avatar-sm">{c.user?.name?.slice(0, 2).toUpperCase()}</div>
              <div style={{ background: 'var(--bg)', borderRadius: 10, padding: '6px 10px', fontSize: 13 }}>
                <strong>{c.user?.name}</strong> {c.text}
              </div>
            </div>
          ))}
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <input style={{ flex: 1, border: '1px solid var(--border)', borderRadius: 20, padding: '6px 12px', fontSize: 13, outline: 'none', fontFamily: 'inherit' }}
              placeholder="Add a comment…" value={comment} onChange={e => setComment(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && submitComment()} />
            <button className="btn btn-primary btn-sm" onClick={submitComment}>Post</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [text, setText] = useState('');
  const [tags, setTags] = useState('');
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    axios.get('/api/posts').then(r => { setPosts(r.data); setLoading(false); });
    axios.get('/api/users/suggestions').then(r => setSuggestions(r.data));
  }, []);

  const submitPost = async () => {
    if (!text.trim()) return;
    setPosting(true);
    try {
      const tagArr = tags.split(',').map(t => t.trim().replace('#', '')).filter(Boolean);
      const res = await axios.post('/api/posts', { text, tags: tagArr });
      setPosts([res.data, ...posts]);
      setText(''); setTags('');
    } catch {}
    setPosting(false);
  };

  const handleLike = async (id) => {
    const res = await axios.put(`/api/posts/${id}/like`);
    setPosts(posts.map(p => p._id === id ? { ...p, likes: res.data.likes } : p));
  };

  const handleDelete = async (id) => {
    await axios.delete(`/api/posts/${id}`);
    setPosts(posts.filter(p => p._id !== id));
  };

  const handleFollow = async (id) => {
    await axios.put(`/api/users/${id}/follow`);
    setSuggestions(suggestions.filter(u => u._id !== id));
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div>
      <div className="page-topbar">
        <h1 className="page-title">Home</h1>
      </div>

      {/* Compose */}
      <div className="compose">
        <div className="compose-row">
          <div className="avatar avatar-md">{initials}</div>
          <div className="compose-textarea">
            <textarea rows={3} placeholder="What's on your mind?" value={text} onChange={e => setText(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && e.metaKey && submitPost()} />
            <input style={{ width: '100%', border: 'none', outline: 'none', fontSize: 13, color: 'var(--text-muted)', fontFamily: 'inherit', marginTop: 4 }}
              placeholder="Tags (comma separated)" value={tags} onChange={e => setTags(e.target.value)} />
          </div>
        </div>
        <div className="compose-footer">
          <span style={{ fontSize: 12, color: 'var(--text-hint)' }}>{text.length}/500</span>
          <button className="btn btn-primary btn-sm" onClick={submitPost} disabled={posting || !text.trim()}>
            {posting ? 'Posting…' : 'Post'}
          </button>
        </div>
      </div>

      {/* Suggestions */}
      {suggestions.length > 0 && (
        <div className="card" style={{ padding: '14px 16px', marginBottom: 16 }}>
          <div className="section-title">Who to follow</div>
          {suggestions.slice(0, 3).map(u => (
            <div key={u._id} className="suggest-item">
              <div className="avatar avatar-sm">{u.name?.slice(0, 2).toUpperCase()}</div>
              <div style={{ flex: 1 }}>
                <Link to={`/profile/${u.username}`} style={{ textDecoration: 'none' }}>
                  <div className="suggest-name">{u.name}</div>
                </Link>
                <div className="suggest-sub">@{u.username}</div>
              </div>
              <button className="btn btn-outline btn-sm" onClick={() => handleFollow(u._id)}>Follow</button>
            </div>
          ))}
        </div>
      )}

      {/* Feed */}
      {loading ? <div className="spinner-wrap"><div className="spinner"></div></div> :
        posts.length === 0 ? <div className="empty-state">No posts yet. Be the first to post!</div> :
        posts.map(p => <PostCard key={p._id} post={p} currentUser={user} onLike={handleLike} onDelete={handleDelete} />)
      }
    </div>
  );
}
