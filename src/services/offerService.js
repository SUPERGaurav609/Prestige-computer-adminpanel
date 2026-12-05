import { getAdminToken } from './adminAuthService';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export const offerService = {
  downloadTemplate() {
    const token = getAdminToken();
    const url = `${API_BASE_URL}/offers/download`;
    return fetch(url, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => {
        if (!res.ok) throw new Error('Download failed');
        return res.blob();
      })
      .then((blob) => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'offers_template.xlsx';
        a.click();
        URL.revokeObjectURL(a.href);
      });
  },

  uploadExcel(file) {
    const token = getAdminToken();
    const formData = new FormData();
    formData.append('file', file);
    return fetch(`${API_BASE_URL}/offers/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    }).then((res) => res.json());
  },

  expireOffers() {
    const token = getAdminToken();
    return fetch(`${API_BASE_URL}/offers/expire`, {
      headers: { Authorization: `Bearer ${token}` },
    }).then((res) => res.json());
  },
};
