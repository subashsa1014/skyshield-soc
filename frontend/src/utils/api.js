const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers
  };

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers
    });

    let data;
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      data = { message: await response.text() };
    }

    return { response, data };
  } catch (err) {
    console.error('[API] Request failed:', err.message);
    return { response: null, data: { error: 'Network error' } };
  }
}

export const api = {
  async login(email, password) {
    const { response, data } = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    return { response, data };
  },

  async getAlerts() {
    const { response, data } = await apiRequest('/alerts');
    return { response, data };
  },

  async createAlert(alert) {
    const { response, data } = await apiRequest('/alerts', {
      method: 'POST',
      body: JSON.stringify(alert)
    });
    return { response, data };
  },

  async updateAlert(id, status) {
    const { response, data } = await apiRequest(`/alerts/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status })
    });
    return { response, data };
  },

  async getIncidents() {
    const { response, data } = await apiRequest('/incidents');
    return { response, data };
  },

  async createIncident(incident) {
    const { response, data } = await apiRequest('/incidents', {
      method: 'POST',
      body: JSON.stringify(incident)
    });
    return { response, data };
  },

  async updateIncident(id, updates) {
    const { response, data } = await apiRequest(`/incidents/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
    return { response, data };
  }
};
