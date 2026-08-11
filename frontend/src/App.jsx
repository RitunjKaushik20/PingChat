import { UserProvider, useUser } from './context/UserContext.jsx';
import LoginScreen from './components/Login/LoginScreen.jsx';
import ChatRoom from './components/Chat/ChatRoom.jsx';

function AppInner() {
  const { username, setUsername, logout } = useUser();

  if (!username) {
    return <LoginScreen onLogin={setUsername} />;
  }

  return <ChatRoom username={username} onLogout={logout} />;
}

export default function App() {
  return (
    <UserProvider>
      <AppInner />
    </UserProvider>
  );
}
