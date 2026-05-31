import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

// Request interceptor to add the access token to every request
api.interceptors.request.use(
  (config) => {
    let tokenStr = '';
    const userData = localStorage.getItem('user');
    if (userData) {
      try {
        const parsed = JSON.parse(userData);
        if (parsed.token) tokenStr = parsed.token;
      } catch (e) {}
    }
    
    if (!tokenStr) {
      tokenStr = localStorage.getItem('access_token') || localStorage.getItem('token') || '';
    }

    if (tokenStr) {
      config.headers.Authorization = `Bearer ${tokenStr}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle token refresh on 401 errors
let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If 401 and not already retrying
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const userData = localStorage.getItem('user');
        if (!userData) throw new Error('No user data found');

        const user = JSON.parse(userData);
        const refreshToken = user.refresh_token;

        if (!refreshToken) throw new Error('No refresh token available');

        // Call the refresh endpoint (Security Service via Gateway)
        const response = await axios.post(`${import.meta.env.VITE_API_URL}/api/refresh`, {
          refresh_token: refreshToken,
        });

        if (response.data.status) {
          const { token, refresh_token, user: updatedUser } = response.data;
          
          // Update localStorage
          const newUserState = {
            ...user,
            ...updatedUser,
            token: token,
            refresh_token: refresh_token,
          };
          localStorage.setItem('user', JSON.stringify(newUserState));

          // Process the queue
          processQueue(null, token);

          // Retry the original request
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        } else {
          throw new Error('Refresh failed');
        }
      } catch (refreshError: any) {
        processQueue(refreshError, null);
        
        // ONLY logout if the refresh token is explicitly invalid (401 or 403)
        // If it's a 500 or network error, don't logout - just let the user try again later
        if (refreshError.response?.status === 401 || refreshError.response?.status === 403) {
          console.error('Session expired or logged in on another device. Logging out...');
          localStorage.removeItem('user');
          // Clear any other auth-related items to ensure a clean state
          localStorage.removeItem('token'); 
          window.location.href = '/login';
        } else {
          console.error('Refresh failed due to server or network error:', refreshError.message);
        }
        
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;
