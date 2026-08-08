import * as mock from './mock';
// import * as http from './http';  // Laravel swap: change these two lines only
import type { Api } from './api/types';

export const api: Api = mock;

// Auth already talks to the Laravel backend — there is no mock behind it.
export { authService as auth } from './http/authService';
export { ApiError } from './api/types';
