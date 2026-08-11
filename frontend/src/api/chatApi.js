const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

async function handleResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data;
}

export async function fetchHistory(limit = 100) {
  const res = await fetch(`${API_URL}/api/messages?limit=${limit}`);
  const data = await handleResponse(res);
  return data.messages;
}

export async function sendMessageViaRest(username, text) {
  const res = await fetch(`${API_URL}/api/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, text }),
  });
  const data = await handleResponse(res);
  return data.message;
}
