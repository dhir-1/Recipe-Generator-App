const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

/**
 * Core helper for fetching resources from the FastAPI backend.
 * Handles prefixing URLs, JSON serialization/deserialization, JWT header injection,
 * and centralized 401 (Unauthorized) interception.
 *
 * @param {string} endpoint - The API endpoint path (e.g., '/auth/signin')
 * @param {Object} options - Standard fetch options plus:
 * @param {boolean} [options.requiresAuth=true] - Whether to attach JWT token
 */
export async function apiFetch(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  
  const headers = {
    ...options.headers,
  };
  
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
  
  const token = localStorage.getItem('token');
  if (token && options.requiresAuth !== false) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const config = {
    ...options,
    headers,
  };
  
  if (options.body) {
    if (options.body instanceof FormData) {
      config.body = options.body;
    } else if (typeof options.body === 'object') {
      config.body = JSON.stringify(options.body);
    }
  }
  
  const response = await fetch(url, config);
  
  // Centralized session expiry check
  if (response.status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('user_id');
    localStorage.removeItem('username');
    window.dispatchEvent(new Event('auth-unauthorized'));
    throw new Error('Session expired. Please sign in again.');
  }
  
  if (!response.ok) {
    let errorMsg = 'An error occurred';
    try {
      const errData = await response.json();
      errorMsg = errData.detail || errData.message || errorMsg;
    } catch (_) {
      errorMsg = response.statusText || errorMsg;
    }
    throw new Error(errorMsg);
  }
  
  if (response.status === 204) {
    return null;
  }
  
  return response.json();
}

/**
 * Sign in a user with username or email and password.
 */
export async function login(username_or_email, password) {
  return apiFetch('/auth/signin', {
    method: 'POST',
    body: { username_or_email, password },
    requiresAuth: false,
  });
}

/**
 * Sign up a new user.
 */
export async function signup(username, email, password) {
  return apiFetch('/auth/signup', {
    method: 'POST',
    body: { username, email, password },
    requiresAuth: false,
  });
}
