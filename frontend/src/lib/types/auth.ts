export interface AuthUser {
  id: string | null
  name: string
  email: string
  role: string
  has_password: boolean
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegistrationCredentials extends LoginCredentials {
  name: string
}

export interface AuthSession {
  token: string
  token_type: 'bearer'
  expires_at: string
  user: AuthUser
}

export interface AuthStatus {
  auth_enabled: boolean
  registration_enabled: boolean
  registration_required: boolean
  user_count: number
}

export interface GoogleAuthConfig {
  enabled: boolean
  client_id: string | null
  nonce: string | null
}

export type GoogleLoginResult =
  | { status: 'success' }
  | { status: 'password_required' }
  | { status: 'error'; error: string }
