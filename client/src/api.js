const API_BASE = import.meta.env.VITE_API_URL || '/api';

export async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers
    }
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${response.status}).`);
  }
  if (response.status === 204) return null;
  return response.json();
}

export const getDashboard = () => request('/dashboard');
export const getResource = (resource, params = {}) => {
  const query = new URLSearchParams(params);
  return request(`/${resource}${query.size ? `?${query}` : ''}`);
};
export const createResource = (resource, values) => request(`/${resource}`, { method: 'POST', body: JSON.stringify(values) });
export const updateResource = (resource, id, values) => request(`/${resource}/${id}`, { method: 'PUT', body: JSON.stringify(values) });
export const deleteResource = (resource, id) => request(`/${resource}/${id}`, { method: 'DELETE' });
