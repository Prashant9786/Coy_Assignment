async function request(path, options = {}) {
  const res = await fetch('/api' + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || 'Something went wrong');
    err.status = res.status;
    throw err;
  }
  return data;
}

export const getFeed = () => request('/feed');
export const getMatches = () => request('/matches');
export const sendSwipe = (profileId, direction) =>
  request('/swipe', { method: 'POST', body: JSON.stringify({ profileId, direction }) });
export const resetDemo = () => request('/reset', { method: 'POST' });
