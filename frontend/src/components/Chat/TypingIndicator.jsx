export default function TypingIndicator({ typingUsers }) {
  if (typingUsers.length === 0) return <div className="typing-indicator-slot" />;

  let label;
  if (typingUsers.length === 1) {
    label = `${typingUsers[0]} is typing`;
  } else if (typingUsers.length === 2) {
    label = `${typingUsers[0]} and ${typingUsers[1]} are typing`;
  } else {
    label = `${typingUsers.length} people are typing`;
  }

  return (
    <div className="typing-indicator-slot">
      <div className="typing-indicator">
        <span className="typing-dots">
          <i /><i /><i />
        </span>
        {label}
      </div>
    </div>
  );
}
