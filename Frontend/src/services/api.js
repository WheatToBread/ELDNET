const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5206').replace(/\/$/, '');
const TOKEN_KEY = 'eldnet_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

// Calls the backend and attaches the token if we have one
export async function apiFetch(path, { method = 'GET', body, signal } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    signal,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let data = null;
  try { data = await response.json(); } catch { /* empty body */ }
  return { ok: response.ok, status: response.status, data };
}

// Turns any error response from the backend into one readable string
export function errorMessage(data, fallback = 'Something went wrong. Please try again.') {
  if (!data) return fallback;
  if (Array.isArray(data)) return data.join(' ');
  if (data.message) return data.message;
  if (data.errors) return Object.values(data.errors).flat().join(' ');
  return fallback;
}

// Shape the rest of the app uses for the logged-in user
export function toUser(data) {
  return { name: data.fullName, fullName: data.fullName, email: data.email };
}

// Cover colors aren't stored in the database, so pick a set per book
const COVER_STYLES = [
  { color: '#D9E2E5', ink: '#354C57', ribbon: '#C94A32' },
  { color: '#EADFC8', ink: '#5A4630', ribbon: '#2F6B5E' },
  { color: '#E4D5DC', ink: '#593A4A', ribbon: '#B8862B' },
  { color: '#D8E4D3', ink: '#33503A', ribbon: '#7A3E2B' },
];

// Converts a book from the API into the shape your components use
export function toCardBook(b) {
  return {
    id: `db-${b.id}`,
    dbId: b.id,
    title: b.title,
    price: Number(b.price),
    subject: b.subject,
    condition: b.condition,
    seller: b.sellerName || 'Student',
    location: b.location || 'Arrange on campus',
    edition: b.edition || 'Student listing',
    note: b.note || '',
    course: b.course || '',
    conditionDetails: b.conditionDetails || '',
    isMine: b.isMine,
    ...COVER_STYLES[b.id % COVER_STYLES.length],
  };
}