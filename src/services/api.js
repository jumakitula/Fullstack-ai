import axios from 'axios';
import demo from './demoApi.js';

// Set VITE_API_URL to use the real Flask backend; leave it empty for demo mode.
const url = import.meta.env.VITE_API_URL;
export const isDemo = !url;
const api = isDemo ? demo : axios.create({ baseURL: url, timeout: 15000 });

export function errorMessage(err) {
  return err.response?.data?.error || 'Could not reach the server. Check that the backend is running.';
}

export default api;
