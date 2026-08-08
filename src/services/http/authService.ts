import { request } from './client';
import type { AuthService } from '../api/types';
import type { AuthSession, User } from '../../types';

// Shapes returned by App\Http\Resources\UserResource and AuthController.
type UserPayload = {
  id: number;
  name: string;
  email: string;
  monthly_budget: string | null;
  created_at: string;
};

type SessionPayload = {
  data: {
    user: UserPayload;
    token: string;
  };
};

function toUser(payload: UserPayload): User {
  return {
    id: payload.id,
    name: payload.name,
    email: payload.email,
    monthlyBudget: payload.monthly_budget,
    createdAt: payload.created_at,
  };
}

function toSession(payload: SessionPayload): AuthSession {
  return {
    user: toUser(payload.data.user),
    token: payload.data.token,
  };
}

export const authService: AuthService = {
  async login(credentials) {
    const payload = await request<SessionPayload>('/login', {
      method: 'POST',
      body: credentials,
    });
    return toSession(payload);
  },

  async register(data) {
    const payload = await request<SessionPayload>('/register', {
      method: 'POST',
      body: data,
    });
    return toSession(payload);
  },

  async logout() {
    await request<void>('/logout', { method: 'POST' });
  },

  async me() {
    const payload = await request<{ data: UserPayload }>('/user');
    return toUser(payload.data);
  },
};
