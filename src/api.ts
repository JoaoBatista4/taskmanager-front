import AsyncStorage from '@react-native-async-storage/async-storage'
import { AuthResponse, Category, DashboardStats, Task, User } from './types'

const BASE_URL = 'http://localhost:8000'

async function getToken(): Promise<string | null> {
  return AsyncStorage.getItem('token')
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = await getToken()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers })

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.detail || `Erro ${res.status}`)
  }

  return res.json()
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (name: string, email: string, password: string) =>
    request<User>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    }),

  // Tasks
  listAllTasks: () => request<Task[]>('/tasks/all'),

  listDeletedTasks: () => request<Task[]>('/tasks/deleted'),

  listTasks: (status?: string, search?: string) => {
    const params = new URLSearchParams()
    if (status) params.set('status', status)
    if (search) params.set('search', search)
    const qs = params.toString()
    return request<Task[]>(`/tasks${qs ? `?${qs}` : ''}`)
  },

  getTask: (id: number) => request<Task>(`/tasks/${id}`),

  createTask: (data: Partial<Task>) =>
    request<Task>('/tasks', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateTask: (id: number, data: Partial<Task>) =>
    request<Task>(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  softDeleteTask: (id: number) =>
    request<Task>(`/tasks/${id}/soft-delete`, { method: 'PATCH' }),

  deleteTask: (id: number) =>
    request<{ detail: string }>(`/tasks/${id}`, { method: 'DELETE' }),

  updateTaskStatus: (id: number, status: string) =>
    request<Task>(`/tasks/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  // Categories
  listAllCategories: () => request<Category[]>('/categories/all'),

  listDeletedCategories: () => request<Category[]>('/categories/deleted'),

  listCategories: () => request<Category[]>('/categories'),

  createCategory: (data: { name: string; color: string }) =>
    request<Category>('/categories', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateCategory: (id: number, data: { name?: string; color?: string }) =>
    request<Category>(`/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  softDeleteCategory: (id: number) =>
    request<Category>(`/categories/${id}/soft-delete`, { method: 'PATCH' }),

  deleteCategory: (id: number) =>
    request<{ detail: string }>(`/categories/${id}`, { method: 'DELETE' }),

  // Dashboard
  getDashboardStats: () => request<DashboardStats>('/dashboard/stats'),
}
