import { useCallback, useEffect, useRef, useState } from 'react';
import { socket } from '../../socket/socket.js';
import { fetchHistory } from '../../api/chatApi.js';
import { useTypingBroadcast } from '../../hooks/useTypingBroadcast.js';
import MessageList from './MessageList.jsx';
import MessageInput from './MessageInput.jsx';
import TypingIndicator from './TypingIndicator.jsx';
import OnlineUsers from '../Sidebar/OnlineUsers.jsx';
import './ChatRoom.css';

export default function ChatRoom({ username, onLogout }) {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [historyError, setHistoryError] = useState('');
  const [connected, setConnected] = useState(socket.connected);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const typingTimersRef = useRef({});
  const { notifyTyping, notifyStopped } = useTypingBroadcast();

  useEffect(() => {
    let cancelled = false;

    fetchHistory()
      .then((history) => {
        if (!cancelled) setMessages(history);
      })
      .catch((err) => {
        if (!cancelled) setHistoryError(err.message);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    socket.connect();
    socket.emit('user:join', username);

    function handleConnect() {
      setConnected(true);
      socket.emit('user:join', username);
    }
    function handleDisconnect() {
      setConnected(false);
    }
    function handleNewMessage(message) {
      setMessages((prev) => {

        if (prev.some((m) => m.id === message.id)) return prev;
        return [...prev, message];
      });
    }
    function handleOnlineUsers(users) {
      setOnlineUsers(users);
    }
    function handleTypingUpdate({ username: who, isTyping }) {
      setTypingUsers((prev) => {
        if (isTyping) {
          return prev.includes(who) ? prev : [...prev, who];
        }
        return prev.filter((name) => name !== who);
      });

      clearTimeout(typingTimersRef.current[who]);
      if (isTyping) {
        typingTimersRef.current[who] = setTimeout(() => {
          setTypingUsers((prev) => prev.filter((name) => name !== who));
        }, 4000);
      }
    }

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('message:new', handleNewMessage);
    socket.on('users:online', handleOnlineUsers);
    socket.on('typing:update', handleTypingUpdate);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('message:new', handleNewMessage);
      socket.off('users:online', handleOnlineUsers);
      socket.off('typing:update', handleTypingUpdate);
      socket.disconnect();
      Object.values(typingTimersRef.current).forEach(clearTimeout);
    };
  }, [username]);

  const handleSend = useCallback(
    (text) => {
      socket.emit('message:send', { username, text }, (response) => {
        if (!response?.ok) {
          console.error('message failed to send:', response?.error);
        }
      });
    },
    [username]
  );

  function handleLogoutClick() {
    onLogout();
  }

  return (
    <div className="chat-shell">
      <div className={`sidebar-overlay ${sidebarOpen ? 'visible' : ''}`} onClick={() => setSidebarOpen(false)} />
      <div className={`sidebar-slot ${sidebarOpen ? 'open' : ''}`}>
        <OnlineUsers users={onlineUsers} currentUsername={username} connected={connected} />
      </div>

      <div className="chat-main">
        <header className="chat-header">
          <button
            className="hamburger"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label="Toggle online users"
          >
            <span /><span /><span />
          </button>

          <div className="chat-header-title">
            <h2>General</h2>
            <p>{onlineUsers.length} online</p>
          </div>

          <button className="logout-btn" onClick={handleLogoutClick}>
            {username}
            <span className="logout-hint">switch</span>
          </button>
        </header>

        {historyError && (
          <div className="banner-error">
            Couldn't load chat history: {historyError}
          </div>
        )}

        <MessageList messages={messages} currentUsername={username} isLoading={isLoading} />

        <TypingIndicator typingUsers={typingUsers.filter((u) => u !== username)} />

        <MessageInput
          onSend={handleSend}
          onTyping={notifyTyping}
          onStopTyping={notifyStopped}
          disabled={!connected}
        />
      </div>
    </div>
  );
}
