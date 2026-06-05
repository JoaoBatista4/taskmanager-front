export interface User {
  id: number
  name: string
  email: string
  created_at?: string
}

export interface Category {
  id: number
  name: string
  color: string
  user_id: number
  created_at?: string
  deleted_at?: string
}

export interface Task {
  id: number
  title: string
  description?: string
  priority: 'baixa' | 'media' | 'alta'
  due_date?: string
  status: 'pendente' | 'andamento' | 'concluida' | 'atrasado'
  category_id?: number | null
  user_id: number
  deleted_at?: string
  created_at?: string
  updated_at?: string
}

export interface DashboardStats {
  total: number
  pending: number
  in_progress: number
  completed: number
  overdue: number
}

export interface AuthResponse {
  token: string
  user: User
}
