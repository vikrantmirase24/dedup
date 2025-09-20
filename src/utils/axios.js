import axios from 'axios';

import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/config-global';

const axiosInstance = axios.create({ baseURL: CONFIG.serverUrl });

axiosInstance.interceptors.request.use(async (config) => {
  const token = sessionStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  try {
    const res = await fetch('https://api.ipify.org?format=json');
    const data = await res.json();
    config.headers['X-Forwarded-For'] = data.ip;
  } catch (e) {
    config.headers['X-Forwarded-For'] = '127.0.0.1';
  }
  config.headers['User-Agent'] = navigator.userAgent;
  return config;
});
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const detail = error?.response?.data?.detail?.toLowerCase() || '';
    if (detail) {
      sessionStorage.clear();
      window.location.href = paths.auth.signIn;
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;

// ----------------------------------------------------------------------

export const fetcher = async (args) => {
  try {
    const [url, config] = Array.isArray(args) ? args : [args];

    const res = await axiosInstance.get(url, { ...config });

    return res.data;
  } catch (error) {
    console.error('Failed to fetch:', error);
    throw error;
  }
};

// ----------------------------------------------------------------------

export const endpoints = {
  auth: {
    signIn: '/auth_system/login/',
    twoStep:'/auth_system/verify-otp/',
    reSendOtp:'/auth_system/resend-otp/',
    forgotPassword:'/auth/forgot-password',
    logout: '/auth_system/logout/',
  },
  dedup:{
    DedupAdd:'/customers/search-by-address/',
    deduplist:'/logs/',
    DedupLoanAccount:'/loan-account-remarks/',
    GetallRemarks:'/loan-account-remarks/',
    totalcount:'/logs/count/',
    downloadAll: '/logs/download-all/',

    masterreamark: '/master-remarks/',
    masterremarkDetail: (id) => `/master-remarks/${id}/`,
  }
};
