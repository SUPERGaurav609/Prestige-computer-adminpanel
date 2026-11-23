import { getAdminToken } from './adminAuthService';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

async function authorizedRequest(endpoint, options = {}) {
  const token = getAdminToken();
  const headers = {
    ...(options.headers || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (!headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = data.message || data.error || `Request failed (${response.status})`;
    const error = new Error(message);
    error.statusCode = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const policyService = {
  /**
   * Fetch all CMS policies & info pages
   */
  async getAllPolicies() {
    const res = await authorizedRequest('/policies');
    return res.data || [];
  },

  /**
   * Get single policy details by slug
   */
  async getPolicyBySlug(slug) {
    const res = await authorizedRequest(`/policies/${encodeURIComponent(slug)}`);
    return res.data || null;
  },

  /**
   * Update a policy page
   */
  async updatePolicy(slug, data) {
    const res = await authorizedRequest(`/policies/${encodeURIComponent(slug)}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return res.data;
  },

  /**
   * Create a new custom CMS policy page
   */
  async createPolicy(data) {
    const res = await authorizedRequest('/policies', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return res.data;
  },

  /**
   * Delete a custom policy page
   */
  async deletePolicy(id) {
    const res = await authorizedRequest(`/policies/${id}`, {
      method: 'DELETE',
    });
    return res.data;
  },
};
