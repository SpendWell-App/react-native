import { API_BASE_URL } from '../../constants/config';
import { ApiError } from '../api/types';

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
};

type ErrorBody = {
  message?: string;
  errors?: Record<string, string[]>;
};

let authToken: string | null = null;

// Kept in module scope so every request picks up the current token without the
// callers having to thread it through.
export function setAuthToken(token: string | null): void {
  authToken = token;
}

export async function request<T>(
  path: string,
  { method = 'GET', body }: RequestOptions = {},
): Promise<T> {
  // Laravel only renders JSON errors when the client asks for JSON — without
  // this header a 422 comes back as an HTML redirect.
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('Could not reach the server. Check your connection.');
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw toApiError(response.status, payload as ErrorBody | null);
  }

  return payload as T;
}

function toApiError(status: number, body: ErrorBody | null): ApiError {
  if (status === 401) {
    return new ApiError('Your session has expired. Please sign in again.');
  }
  // Laravel sets `message` to the first validation failure, which is already
  // the most useful thing to show.
  if (status === 422 && body?.message) {
    return new ApiError(body.message, body.errors ?? {});
  }
  return new ApiError(body?.message ?? 'Something went wrong. Please try again.');
}
