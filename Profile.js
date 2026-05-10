import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

function timeAgo(date) {
  const diff = (Date.now() - new Date(date)) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}d`;
}

export default function Profile() {
  const { username } = useParams();
  const { user: currentUser, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', bio: '' });
  const [saving, setSaving] = useState(false);

  const isOwn = currentUser?.username === username;

  useEffect(() => {
    setLoading(true);
    axios.get(`/api/users/${username}`).then(r => {
      setProfile(r.data.user);
      setPosts(r.data.posts);
      setEditForm({ name: r.data.user.name, bio: r.data.user.bio });
    }).finally(() => setLoading(false));
  }, [username]);

  const handleFollow = async () => {
    const res = await axios.put(`/api/users/${profile._id}/follow`);
    setProfile(prev => ({
      ...prev,
      followers: res.data.following
        ? [...prev.followers, { _id: currentUser._id }]
        : prev.followers.filter(f => f._id !== currentUser._id)
    }));
  };

  const saveProfile = async () => {
    setSaving(true);
    try {
      const res = await axios.put('/api/users/profile', editForm);
      setProfile(res.data);
      updateUser(res.data);
      setEditing(false);
    } catch {}
    setSaving(false);
  };

  if (loading) return <div className="spinner-wrap"><div className="spinner"></div></div>;
  if (!profile) return <div className="empty-state">User not found</div>;

  const initials = profile.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const isFollowing = profile.followers?.some(f => f._id === currentUser?._id);

  return (
    <div>
      <div className="card" style={{ marginBottom: 16, overflow: 'hidden' }}>
        <div className="profile-cover" style={{ position: 'relative' }}>
          {isOwn && (
            <button className="btn btn-outline btn-sm profile-edit-btn"
              style={{ position: 'absolute', top: 16, right: 16 }}
              onClick={() => setEditing(!editing)}>
              {editing ? 'Cancel' : '✏️ Edit Profile'}
            </button>
          )}
        </div>
        <div style={{ position: 'relative' }}>
          <div style={{ position: 'absolute', top: -44, left: 20 }}>
            <div className="avatar avatar-xl" style={{ border: '4px solid white' }}>{initials}</div>
          </div>
          <div className="profile-info" style={{ paddingTop: 52 }}>
            {editing ? (
              <div>
                <div className="form-group">
                  <label className="form-label">Name</label>
                  <input className="form-input" value={editForm.name} onChange={e => setEditForm({ ...editForm, name: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Bio</label>
                  <textarea className="form-input" rows={3} value={editForm.bio} onChange={e => setEditForm({ ...editForm, bio: e.target.value })} style={{ resize: 'vertical' }} />
                </div>
                <button className="btn btn-primary btn-sm" onClick={saveProfile} disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontSize: 20, fontWeight: 700 }}>{profile.name}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>@{profile.username}</div>
                    {profile.bio && <div style={{ marginTop: 8, fontSize: 14, lineHeight: 1.6 }}>{profile.bio}</div>}
                  </div>
                  {!isOwn && (
                    <button className={`btn btn-sm ${isFollowing ? 'btn-outline' : 'btn-primary'}`} onClick={handleFollow}>
                      {isFollowing ? 'Unfollow' : 'Follow'}
                    </button>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 20, marginTop: 12 }}>
                  <span style={{ fontSize: 14 }}><strong>{profile.following?.length || 0}</strong> <span style={{ color: 'var(--text-muted)' }}>Following</span></span>
                  <span style={{ fontSize: 14 }}><strong>{profile.followers?.length || 0}</strong> <span style={{ color: 'var(--text-muted)' }}>Followers</span></span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* User posts */}
      <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>Posts</div>
      {posts.length === 0 ? <div className="empty-state">No posts yet</div> :
        posts.map(p => (
          <div key={p._id} className="post">
            <div className="post-body">{p.text}</div>
            {p.tags?.map(t => <span key={t} className="post-tag">#{t} </span>)}
            <div style={{ marginTop: 8, fontSize: 12, color: 'var(--text-muted)' }}>
              ❤️ {p.likes?.length || 0} · 💬 {p.comments?.length || 0} · {timeAgo(p.createdAt)}
            </div>
          </div>
        ))}
    </div>
  );
}
