import { colorForUsername, initialsForUsername } from '../../utils/avatarColor';
import './OnlineUsers.css';

export default function OnlineUsers({ users, currentUsername, connected }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <span className="login-brand-dot" style={{ marginRight: 8 }} />
        <span className="sidebar-title">Pingback</span>
      </div>

      <div className="sidebar-status">
        <span className={`status-dot ${connected ? 'up' : 'down'}`} />
        {connected ? 'Connected' : 'Reconnecting…'}
      </div>

      <div className="sidebar-section-label">
        Online — {users.length}
      </div>

      <ul className="user-list scroll-panel">
        {users.map((name) => (
          <li key={name} className="user-list-item">
            <span
              className="user-avatar"
              style={{ background: colorForUsername(name) }}
            >
              {initialsForUsername(name)}
            </span>
            <span className="user-name">
              {name}
              {name === currentUsername && <span className="user-you-tag">you</span>}
            </span>
            <span className="status-dot up" />
          </li>
        ))}
        {users.length === 0 && (
          <li className="user-list-empty">Nobody else is here yet.</li>
        )}
      </ul>
    </aside>
  );
}
