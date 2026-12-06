import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api',
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (payload) => api.post('/auth/register', payload),
  me: () => api.get('/auth/me'),
  updateBudget: (monthlyBudget) =>
    api.put('/auth/budget', { monthly_budget: monthlyBudget }),
}

export const expenseService = {
  list: (params) => api.get('/expenses/', { params }),
  summary: () => api.get('/expenses/summary'),
  exportCsv: (params) =>
    api.get('/expenses/export', { params, responseType: 'blob' }),
  create: (payload) => api.post('/expenses/', payload),
  update: (id, payload) => api.put(`/expenses/${id}`, payload),
  remove: (id) => api.delete(`/expenses/${id}`),
}

export const categoryService = {
  list: () => api.get('/categories/'),
  create: (payload) => api.post('/categories/', payload),
  remove: (id) => api.delete(`/categories/${id}`),
}

export default api
