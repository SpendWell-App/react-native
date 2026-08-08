import * as mock from './mock';
// import * as http from './http';  // Laravel swap: change these two lines only
import type { Api } from './api/types';

export const api: Api = mock;
export { ApiError } from './api/types';
