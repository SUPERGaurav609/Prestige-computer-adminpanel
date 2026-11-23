import { BACKEND_BASE_URL, getAdminToken } from './adminAuthService';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export const getFullFlyerImageUrl = (imagePath) => {
  if (!imagePath) return '/banner/product.png';
  if (
    imagePath.startsWith('http://') ||
    imagePath.startsWith('https://') ||
    imagePath.startsWith('data:')
  ) {
    return imagePath;
  }
  const cleanPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
  if (cleanPath.startsWith('/banner/')) {
    return cleanPath;
  }
  return `${BACKEND_BASE_URL}${cleanPath}`;
};

async function authorizedRequest(endpoint, options = {}) {
  const token = getAdminToken();
  const headers = {
    ...(options.headers || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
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

export const flyerService = {
  /**
   * Fetch all flyers for admin (includes inactive)
   */
  async getFlyers(params = {}) {
    const searchParams = new URLSearchParams({ all: 'true' });
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        searchParams.append(k, String(v));
      }
    });

    const res = await authorizedRequest(`/flyers?${searchParams.toString()}`);
    return res.data?.flyers || [];
  },

  /**
   * Create a new flyer
   */
  async createFlyer(formDataOrPayload) {
    const isForm = formDataOrPayload instanceof FormData;
    const res = await authorizedRequest('/flyers', {
      method: 'POST',
      body: isForm ? formDataOrPayload : JSON.stringify(formDataOrPayload),
    });
    return res.data;
  },

  /**
   * Update an existing flyer
   */
  async updateFlyer(id, formDataOrPayload) {
    const isForm = formDataOrPayload instanceof FormData;
    const res = await authorizedRequest(`/flyers/${id}`, {
      method: 'PUT',
      body: isForm ? formDataOrPayload : JSON.stringify(formDataOrPayload),
    });
    return res.data;
  },

  /**
   * Toggle flyer active/hidden status
   */
  async toggleStatus(id) {
    const res = await authorizedRequest(`/flyers/${id}/toggle-status`, {
      method: 'PATCH',
    });
    return res.data;
  },

  /**
   * Renew / extend flyer validity
   */
  async renewFlyer(id, days = 7) {
    const res = await authorizedRequest(`/flyers/${id}/renew`, {
      method: 'PATCH',
      body: JSON.stringify({ days }),
    });
    return res.data;
  },

  /**
   * Delete flyer
   */
  async deleteFlyer(id) {
    const res = await authorizedRequest(`/flyers/${id}`, {
      method: 'DELETE',
    });
    return res.data;
  },
};
