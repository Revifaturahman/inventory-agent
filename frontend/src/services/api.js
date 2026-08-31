/**
 * Centralized API Client for Inventory Agent Backend REST API
 */

const API_BASE_URL = '/api';

async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  if (config.body && typeof config.body === 'object') {
    config.body = JSON.stringify(config.body);
  }

  try {
    const response = await fetch(url, config);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const errorMessage = data?.message || `Request failed with status ${response.status}`;
      const error = new Error(errorMessage);
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data.data !== undefined ? data.data : data;
  } catch (err) {
    if (err.name === 'TypeError' && err.message.includes('fetch')) {
      throw new Error('Cannot connect to backend server. Make sure the API is running on port 3000.');
    }
    throw err;
  }
}

export const api = {
  // Health
  getHealth: () => request('/health'),

  // Categories
  getCategories: () => request('/categories'),
  getCategory: (id) => request(`/categories/${id}`),
  createCategory: (data) => request('/categories', { method: 'POST', body: data }),
  updateCategory: (id, data) => request(`/categories/${id}`, { method: 'PUT', body: data }),
  deleteCategory: (id) => request(`/categories/${id}`, { method: 'DELETE' }),

  // Products
  getProducts: () => request('/products'),
  getProduct: (id) => request(`/products/${id}`),
  createProduct: (data) => request('/products', { method: 'POST', body: data }),
  updateProduct: (id, data) => request(`/products/${id}`, { method: 'PUT', body: data }),
  deleteProduct: (id) => request(`/products/${id}`, { method: 'DELETE' }),

  // Variants
  getVariants: () => request('/variants'),
  getVariant: (id) => request(`/variants/${id}`),
  createVariant: (data) => request('/variants', { method: 'POST', body: data }),
  updateVariant: (id, data) => request(`/variants/${id}`, { method: 'PUT', body: data }),
  deleteVariant: (id) => request(`/variants/${id}`, { method: 'DELETE' }),

  // Inventory / Low Stock
  getLowStockVariants: () => request('/inventory/low-stock'),
  getVariantStock: (variantId) => request(`/inventory/stock/${variantId}`),

  // Stock Opnames
  getStockOpnames: () => request('/stock-opnames'),
  getStockOpname: (id) => request(`/stock-opnames/${id}`),
  createStockOpname: (data) => request('/stock-opnames', { method: 'POST', body: data }),
  addStockOpnameItem: (opnameId, data) => request(`/stock-opnames/${opnameId}/items`, { method: 'POST', body: data }),
  updateStockOpnameItem: (opnameId, itemId, data) =>
    request(`/stock-opnames/${opnameId}/items/${itemId}`, { method: 'PUT', body: data }),
  completeStockOpname: (opnameId) => request(`/stock-opnames/${opnameId}/complete`, { method: 'POST' }),

  // Purchases
  getPurchases: () => request('/purchases'),
  getPurchase: (id) => request(`/purchases/${id}`),
  createPurchase: (data) => request('/purchases', { method: 'POST', body: data }),
  updatePurchase: (id, data) => request(`/purchases/${id}`, { method: 'PUT', body: data }),
  deletePurchase: (id) => request(`/purchases/${id}`, { method: 'DELETE' }),
};

export default api;
