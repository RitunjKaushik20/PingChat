import { colorForUsername, initialsForUsername } from '../../utils/avatarColor';
import { formatClock } from '../../utils/formatTime';

export default function MessageBubble({ message, isOwn, showAuthor }) {
  const color = colorForUsername(message.username);

  return (
    <div className={`bubble-row ${isOwn ? 'own' : ''}`}>
      {!isOwn && (
        <div
          className="bubble-avatar"
          style={{ background: showAuthor ? color : 'transparent' }}
        >
          {showAuthor ? initialsForUsername(message.username) : ''}
        </div>
      )}

      <div className="bubble-stack">
        {!isOwn && showAuthor && (
          <span className="bubble-author" style={{ color }}>
            {message.username}
          </span>
        )}
        <div className={`bubble ${isOwn ? 'bubble-own' : 'bubble-other'}`}>
          <span className="bubble-text">{message.text}</span>
          <span className="bubble-time">{formatClock(message.created_at)}</span>
        </div>
      </div>
    </div>
  );
}
