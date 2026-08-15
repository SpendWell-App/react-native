// import * as mock from './mock';  // swap seam: change these two lines only
import * as http from './http';
import type { Api } from './api/types';

export const api: Api = http;

// Auth already talks to the Laravel backend — there is no mock behind it.
export { authService as auth } from './http/authService';
export { ApiError } from './api/types';
