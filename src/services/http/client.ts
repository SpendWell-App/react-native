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

// fetch rejects for everything below HTTP — DNS, TLS, a dropped connection —
// and also when a multipart body names a file it cannot read, which is
// indistinguishable from here. Keeping the underlying message in development is
// the only way to tell those apart.
function toNetworkError(error: unknown): ApiError {
  const message = 'Could not reach the server. Check your connection.';
  if (__DEV__ && error instanceof Error && error.message) {
    return new ApiError(`${message}\n\n[dev] ${error.message}`);
  }
  return new ApiError(message);
}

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
  } catch (error) {
    throw toNetworkError(error);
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

// Multipart uploads can't go through `request`: the body must stay a FormData
// so fetch can set its own `Content-Type` boundary, and JSON.stringify would
// destroy it.
export async function upload<T>(path: string, form: FormData): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers,
      body: form,
    });
  } catch (error) {
    throw toNetworkError(error);
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw toApiError(response.status, payload as ErrorBody | null);
  }

  return payload as T;
}

// Laravel reads array filters from the query string, and skipping absent values
// keeps `sometimes` rules from seeing empty ones. An empty string has to go too:
// the server treats a filter key as present rather than truthy, so sending
// `account_id=` reads as "match nothing" instead of "no filter".
export function toQuery(params: Record<string, string | null | undefined>): string {
  const entries = Object.entries(params).filter(
    (entry): entry is [string, string] => Boolean(entry[1]),
  );
  if (entries.length === 0) {
    return '';
  }
  return `?${entries
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join('&')}`;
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
