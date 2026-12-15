const BASE_URL = 'http://localhost:8080';

async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  
  const headers = {
    ...options.headers,
  };

  // Do not set Content-Type if we're sending FormData
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const url = `${BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
  
  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    const contentType = response.headers.get('content-type');
    let data;

    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      data = await response.text();
    }

    if (!response.ok) {
      throw new Error(data?.message || data || `Error: ${response.status} ${response.statusText}`);
    }

    return data;
  } catch (error) {
    console.error(`API Fetch Error [${url}]:`, error);
    throw error;
  }
}

export const api = {
  // Auth
  auth: {
    login: (email, password) => 
      apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
    register: (name, email, password) => 
      apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
      }),
  },

  // Dashboard
  dashboard: {
    getStats: () => apiFetch('/dashboard'),
  },

  // Categories
  categories: {
    getAll: () => apiFetch('/category'),
    getById: (id) => apiFetch(`/category/${id}`),
    getByName: (name) => apiFetch(`/category/${name}`),
    create: (name) => 
      apiFetch('/category', {
        method: 'POST',
        body: JSON.stringify({ name }),
      }),
    update: (id, name) => 
      apiFetch(`/category/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ name }),
      }),
    delete: (id) => 
      apiFetch(`/category/${id}`, {
        method: 'DELETE',
      }),
  },

  // Products
  products: {
    getAll: () => apiFetch('/product'),
    getById: (id) => apiFetch(`/product/${id}`),
    getByName: (name) => apiFetch(`/product/name/${name}`),
    create: (productDto) => 
      apiFetch('/product', {
        method: 'POST',
        body: JSON.stringify(productDto),
      }),
    update: (id, productDto) => 
      apiFetch(`/product/${id}`, {
        method: 'PUT',
        body: JSON.stringify(productDto),
      }),
    delete: (id) => 
      apiFetch(`/product/${id}`, {
        method: 'DELETE',
      }),
  },

  // Tables
  tables: {
    getAll: () => apiFetch('/table'),
    getById: (id) => apiFetch(`/table/${id}`),
    create: (tableNumber) => 
      apiFetch('/table', {
        method: 'POST',
        body: JSON.stringify({ tableNumber }),
      }),
    update: (id, tableNumber) => 
      apiFetch(`/table/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ tableNumber }),
      }),
    delete: (id) => 
      apiFetch(`/table/${id}`, {
        method: 'DELETE',
      }),
  },

  // Orders
  orders: {
    getAll: () => apiFetch('/order'),
    getById: (id) => apiFetch(`/order/${id}`),
    create: (orderDto) => 
      apiFetch('/order', {
        method: 'POST',
        body: JSON.stringify(orderDto),
      }),
    update: (id, orderDto) => 
      apiFetch(`/order/${id}`, {
        method: 'PUT',
        body: JSON.stringify(orderDto),
      }),
    delete: (id) => 
      apiFetch(`/order/${id}`, {
        method: 'DELETE',
      }),
    updateStatus: (id, status) => 
      apiFetch(`/order/status/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      }),
    getByStatus: (status) => 
      apiFetch('/order/status', {
        method: 'GET',
        // In Spring Boot, request body in GET might not always be handled by some libraries,
        // but the controller signature is @RequestBody OrderStatus orderStatus.
        // Let's pass it in body.
        body: JSON.stringify(status),
      }),
  },
};
