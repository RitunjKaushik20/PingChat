import { useRef, useState } from 'react';

export default function MessageInput({ onSend, onTyping, onStopTyping, disabled }) {
  const [text, setText] = useState('');
  const textareaRef = useRef(null);

  function autoGrow(el) {
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }

  function handleChange(e) {
    setText(e.target.value);
    autoGrow(e.target);
    if (e.target.value.trim()) {
      onTyping();
    } else {
      onStopTyping();
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || disabled) return;

    onSend(trimmed);
    setText('');
    onStopTyping();
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  }

  return (
    <form className="message-input-bar" onSubmit={handleSubmit}>
      <textarea
        ref={textareaRef}
        rows={1}
        placeholder={disabled ? 'Reconnecting…' : 'Type a message…'}
        value={text}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onBlur={onStopTyping}
        disabled={disabled}
      />
      <button type="submit" disabled={disabled || !text.trim()} aria-label="Send message">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path
            d="M3.4 20.4L21 12 3.4 3.6 3.4 10.2 15 12 3.4 13.8 3.4 20.4Z"
            fill="currentColor"
          />
        </svg>
      </button>
    </form>
  );
}
