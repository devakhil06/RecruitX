import api from './api'

export interface RegisterData {
  full_name: string
  email: string
  password: string
  role: 'candidate' | 'recruiter'
}

export interface LoginData {
  email: string
  password: string
}

export interface AuthResponse {
  access_token: string
  token_type: string
  user: {
    id: number
    full_name: string
    email: string
    role: 'candidate' | 'recruiter'
  }
}

const authService = {
  async register(data: RegisterData) {
    const response = await api.post('/auth/register', data)
    return response.data
  },

  async login(data: LoginData): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>(
      '/auth/login',
      data
    )

    localStorage.setItem(
      'access_token',
      response.data.access_token
    )

    return response.data
  },

  async getProfile() {
    const response = await api.get('/auth/me')
    return response.data
  },

  logout() {
    localStorage.removeItem('access_token')
  },
}

export default authService
