import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

// Pass Auth Token in Request Header
API.interceptors.request.use((req) => {
  const token = localStorage.getItem('token');
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

// Token Expire handling (Response Interceptor)
API.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle 401 only if not already on auth endpoints (/auth/login, /auth/register)
    const isAuthEndpoint = error.config?.url?.includes('/auth/login') || error.config?.url?.includes('/auth/register');
    
    if (error.response && error.response.status === 401 && !isAuthEndpoint) {
      const publicPaths = ['/', '/login', '/register', '/menu'];
      const isPublicPath = publicPaths.includes(window.location.pathname) || window.location.pathname.startsWith('/restaurant/');

      if (!isPublicPath) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default API;
