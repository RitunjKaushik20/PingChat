const PALETTE = [
  '#ff6b6b', '#f7b733', '#4ecdc4', '#556fb5',
  '#c44dff', '#2ed573', '#ff9f43', '#5f27cd',
  '#00d2d3', '#ff6392',
];

export function colorForUsername(name = '') {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % PALETTE.length;
  return PALETTE[index];
}

export function initialsForUsername(name = '') {
  const trimmed = name.trim();
  if (!trimmed) return '?';
  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}
