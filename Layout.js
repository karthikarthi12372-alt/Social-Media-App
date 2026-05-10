import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const icons = {
  home: '🏠', explore: '🔍', messages: '💬', profile: '👤', logout: '🚪'
};

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-icon">⚡</div>
          <span className="logo-text">Nexus</span>
        </div>
        <nav className="nav">
          <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <span className="icon">{icons.home}</span> Home
          </NavLink>
          <NavLink to="/explore" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <span className="icon">{icons.explore}</span> Explore
          </NavLink>
          <NavLink to="/messages" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <span className="icon">{icons.messages}</span> Messages
          </NavLink>
          <NavLink to={`/profile/${user?.username}`} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <span className="icon">{icons.profile}</span> Profile
          </NavLink>
          <button onClick={handleLogout} className="nav-link" style={{ background: 'none', border: 'none', cursor: 'pointer', width: '100%', textAlign: 'left' }}>
            <span className="icon">{icons.logout}</span> Logout
          </button>
        </nav>
        <div className="sidebar-user">
          <div className="avatar avatar-sm">{initials}</div>
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>@{user?.username}</div>
          </div>
        </div>
      </aside>
      <main className="main-content">{children}</main>
    </div>
  );
}
