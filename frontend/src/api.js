async function request(path, options = {}) {
  // VITE_API_URL = backend URL when deployed separately (e.g. https://todo-backend.onrender.com)
  const res = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/todos${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.status === 204 ? null : res.json();
}

export const api = {
  list: () => request(''),
  create: (title) => request('', { method: 'POST', body: JSON.stringify({ title }) }),
  update: (id, changes) => request(`/${id}`, { method: 'PATCH', body: JSON.stringify(changes) }),
  remove: (id) => request(`/${id}`, { method: 'DELETE' }),
};
