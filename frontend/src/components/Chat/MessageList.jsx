import { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble.jsx';
import { formatDayLabel } from '../../utils/formatTime.js';

export default function MessageList({ messages, currentUsername, isLoading }) {
  const bottomRef = useRef(null);
  const containerRef = useRef(null);
  const wasNearBottomRef = useRef(true);

  useEffect(() => {
    if (wasNearBottomRef.current) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  function handleScroll() {
    const el = containerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    wasNearBottomRef.current = distanceFromBottom < 150;
  }

  if (isLoading) {
    return (
      <div className="message-list-empty">
        <div className="spinner" />
        <p>Loading chat history…</p>
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="message-list-empty">
        <p>No messages yet. Be the first to say something 👋</p>
      </div>
    );
  }

  let lastDay = null;
  let lastAuthor = null;

  return (
    <div className="message-list scroll-panel" ref={containerRef} onScroll={handleScroll}>
      {messages.map((msg) => {
        const dayLabel = formatDayLabel(msg.created_at);
        const showDivider = dayLabel !== lastDay;
        lastDay = dayLabel;

        const showAuthor = msg.username !== lastAuthor || showDivider;
        lastAuthor = msg.username;

        return (
          <div key={msg.id}>
            {showDivider && (
              <div className="day-divider">
                <span>{dayLabel}</span>
              </div>
            )}
            <MessageBubble
              message={msg}
              isOwn={msg.username === currentUsername}
              showAuthor={showAuthor}
            />
          </div>
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
}
