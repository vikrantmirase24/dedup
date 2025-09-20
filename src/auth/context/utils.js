import Cookies from 'js-cookie';

import { paths } from 'src/routes/paths';

import axios from 'src/utils/axios';
import { encryptValue } from 'src/utils/crypto';

import { PORTAL_KEY,STORAGE_KEY } from './constant';

// ----------------------------------------------------------------------

export function jwtDecode(token) {
  try {
    if (!token) return null;

    const parts = token.split('.');
    if (parts.length < 2) {
      throw new Error('Invalid token!');
    }

    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const decoded = JSON.parse(atob(base64));

    return decoded;
  } catch (error) {
    console.error('Error decoding token:', error);
    throw error;
  }
}

// ----------------------------------------------------------------------

export function isValidToken(accessToken) {
  if (!accessToken) {
    return false;
  }
  
  try {
    const decoded = jwtDecode(accessToken);

    if (!decoded || !('exp' in decoded)) {
      return false;
    }

    const currentTime = Date.now() / 1000;
    return decoded.exp > currentTime;
  } catch (error) {
    console.error('Error during token validation:', error);
    return false;
  }
}

// ----------------------------------------------------------------------

export function tokenExpired(exp) {
  const currentTime = Date.now();
  const timeLeft = exp * 1000 - currentTime;

  setTimeout(() => {
    try {
      alert('Token expired!');
      sessionStorage.removeItem(STORAGE_KEY);
      window.location.href = paths.auth.signIn;
    } catch (error) {
      console.error('Error during token expiration:', error);
      throw error;
    }
  }, timeLeft);
}

// ----------------------------------------------------------------------

export async function setSession(accessToken, refreshToken) {
  try {
    if (accessToken && refreshToken) {
      sessionStorage.setItem('access_token', accessToken);
      sessionStorage.setItem('refresh_token', refreshToken);

      axios.defaults.headers.common.Authorization = `Bearer ${accessToken}`;

      const decodedToken = jwtDecode(accessToken);
      if (decodedToken && 'exp' in decodedToken) {
        tokenExpired(decodedToken.exp); 
      } else {
        throw new Error('Invalid access token!');
      }
    } else {
      sessionStorage.removeItem('access_token');
      sessionStorage.removeItem('refresh_token');
      delete axios.defaults.headers.common.Authorization;
    }
  } catch (error) {
    console.error('Error during set session:', error);
    throw error;
  }
}

export async function setCookies(accessToken,portalId) {
  try {
    if (accessToken && portalId) {
        Cookies.set(STORAGE_KEY, accessToken, {
          path: '/', 
          domain: 'localhost', 
          sameSite: 'lax', 
          secure: false, 
        });
        Cookies.set(PORTAL_KEY, encryptValue(portalId),{
          path: '/', 
          domain: 'localhost', 
          sameSite: 'lax', 
          secure: false, 
        });
      axios.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
      axios.defaults.headers.common['user-agent'] = navigator.userAgent;
      axios.defaults.headers.common['x-forwarded-for'] = '106.213.87.10';
      const decodedToken = jwtDecode(accessToken);
      if (decodedToken && 'exp' in decodedToken) {
        tokenExpired(decodedToken.exp);
      } else {
        throw new Error('Invalid access token!');
      }
    } else {
     // Cookies.remove(STORAGE_KEY);
      Cookies.remove(PORTAL_KEY);
      sessionStorage.removeItem(STORAGE_KEY);
      delete axios.defaults.headers.common.Authorization;
      window.location.replace(import.meta.env.VITE_PORTAL_SSO_URL);
    }
  } catch (error) {
    console.error('Error during set session:', error);
    throw error;
  }
}



