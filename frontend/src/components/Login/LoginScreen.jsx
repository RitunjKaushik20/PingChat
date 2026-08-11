import { useState } from 'react';
import './LoginScreen.css';

export default function LoginScreen({ onLogin }) {
  const [name, setName] = useState('');
  const [touched, setTouched] = useState(false);

  const trimmed = name.trim();
  const isValid = trimmed.length >= 2 && trimmed.length <= 24;

  function handleSubmit(e) {
    e.preventDefault();
    setTouched(true);
    if (!isValid) return;
    onLogin(trimmed);
  }

  return (
    <div className="login-screen">
      <div className="login-card">
        <div className="login-brand">
          <span className="login-brand-dot" />
          Pingback
        </div>
        <h1>Pick a name, jump in.</h1>
        <p className="login-subtitle">
          No password, no signup form. Just tell everyone who you are.
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <label htmlFor="username" className="sr-only">
            Username
          </label>
          <input
            id="username"
            autoFocus
            placeholder="e.g. rahul, priya_k, night_owl"
            value={name}
            maxLength={24}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => setTouched(true)}
          />
          {touched && !isValid && (
            <p className="login-error">
              Name needs to be 2–24 characters long.
            </p>
          )}

          <button type="submit" disabled={!isValid}>
            Enter chat
          </button>
        </form>

        <p className="login-footnote">
          This is a demo login — anyone can use any name, there's no real
          account behind it.
        </p>
      </div>
    </div>
  );
}
