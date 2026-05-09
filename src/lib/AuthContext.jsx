// @ts-nocheck

import React, { createContext, useState, useContext, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { appParams } from '@/lib/app-params';
import { createAxiosClient } from '@base44/sdk/dist/utils/axios-client';

const BASE44_SERVER_URL = 'https://base44.app';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [isLoadingPublicSettings, setIsLoadingPublicSettings] = useState(true);
  const [authError, setAuthError] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [appPublicSettings, setAppPublicSettings] = useState(null); // Contains only { id, public_settings }

  useEffect(() => {
    checkAppState();
  }, []);

  const checkAppState = async () => {
    try {
      if (!appParams.isConfigured) {
        setAppPublicSettings(null);
        setUser(null);
        setIsAuthenticated(false);
        setIsLoadingPublicSettings(false);
        setIsLoadingAuth(false);
        setAuthChecked(true);
        setAuthError(null);
        return;
      }

      setIsLoadingPublicSettings(true);
      setAuthError(null);
      
      // First, check app public settings (with token if available)
      // This will tell us if auth is required, user not registered, etc.
      const appClient = createAxiosClient({
        baseURL: `${BASE44_SERVER_URL}/api/apps/public`,
        headers: {
          'X-App-Id': appParams.appId,
          'api_key': appParams.apiKey,
        },
        token: appParams.token, // Include token if available
        interceptResponses: true
      });
      
      try {
        const publicSettings = await appClient.get(`/prod/public-settings/by-id/${appParams.appId}`);
        setAppPublicSettings(publicSettings);
        
        // If we got the app public settings successfully, check if user is authenticated
        if (appParams.token) {
          await checkUserAuth();
        } else {
          // Also support local auth (no Base44) by checking local storage token
          const localToken = (typeof window !== 'undefined' && window.localStorage) ? window.localStorage.getItem('local_auth_token') : null;
          if (localToken) {
            await checkUserAuth();
          } else {
            setIsLoadingAuth(false);
            setIsAuthenticated(false);
            setAuthChecked(true);
          }
        }
        setIsLoadingPublicSettings(false);
      } catch (appError) {
        console.error('App state check failed:', appError);
        
        // Handle app-level errors
        if (appError.status === 403 && appError.data?.extra_data?.reason) {
          const reason = appError.data.extra_data.reason;
          setAuthError({
            type: 'auth_required',
            message: reason === 'user_not_registered'
              ? 'Please sign in or create an account to continue.'
              : 'Authentication required'
          });
        } else {
          setAuthError({
            type: 'unknown',
            message: appError.message || 'Failed to load app'
          });
        }
        setIsLoadingPublicSettings(false);
        setIsLoadingAuth(false);
      }
    } catch (error) {
      console.error('Unexpected error:', error);
      setAuthError({
        type: 'unknown',
        message: error.message || 'An unexpected error occurred'
      });
      setIsLoadingPublicSettings(false);
      setIsLoadingAuth(false);
    }
  };

  const checkUserAuth = async () => {
    try {
      // Support local auth when Base44 isn't used or when a local token exists
      setIsLoadingAuth(true);
      try {
        const localToken = (typeof window !== 'undefined' && window.localStorage) ? window.localStorage.getItem('local_auth_token') : null;
        if (localToken) {
          const storedUser = JSON.parse(window.localStorage.getItem('local_current_user') || 'null');
          if (storedUser) {
            setUser(storedUser);
            setIsAuthenticated(true);
            setAuthError(null);
            setIsLoadingAuth(false);
            setAuthChecked(true);
            return;
          }
        }

        if (!appParams.isConfigured) {
          setUser(null);
          setIsAuthenticated(false);
          setIsLoadingAuth(false);
          setAuthChecked(true);
          return;
        }

        const currentUser = await base44.auth.me();
        setUser(currentUser);
        setIsAuthenticated(true);
        setAuthError(null);
        setIsLoadingAuth(false);
        setAuthChecked(true);
      } catch (err) {
        throw err;
      }
    } catch (error) {
      console.error('User auth check failed:', error);
      setIsLoadingAuth(false);
      setIsAuthenticated(false);
      setAuthChecked(true);
      
      // If user auth fails, it might be an expired token
      if (error.status === 401 || error.status === 403) {
        setAuthError({
          type: 'auth_required',
          message: 'Authentication required'
        });
      }
    }
  };

  // Local auth helpers (client-side only)
  const _getLocalUsers = () => {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem('local_users');
    if (!raw) return [];
    try { return JSON.parse(raw); } catch { return []; }
  };

  const _saveLocalUsers = (users) => {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem('local_users', JSON.stringify(users));
  };

  // Ensure admin user exists
  const _ensureAdminUser = () => {
    const users = _getLocalUsers();
    const adminEmail = 'mrflux3602@gmail.com';
    const admin = users.find(u => u.email === adminEmail);
    if (!admin) {
      users.push({ email: adminEmail, password: '3602mskt', isAdmin: true });
      _saveLocalUsers(users);
    }
  };

  const signUpLocal = async (email, password) => {
    // Try server first (persistent storage)
    if (appParams.localApiBaseUrl) {
      try {
        const res = await fetch(`${appParams.localApiBaseUrl}/auth/signup`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          const err = new Error(data.message || 'Unable to sign up');
          err.status = res.status;
          throw err;
        }
        const loginRes = await fetch(`${appParams.localApiBaseUrl}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const loginData = await loginRes.json();
        window.localStorage.setItem('local_auth_token', loginData.token || 'local');
        window.localStorage.setItem('local_current_user', JSON.stringify({ email: loginData.email, isAdmin: loginData.isAdmin }));
        setUser({ email: loginData.email, isAdmin: loginData.isAdmin });
        setIsAuthenticated(true);
        return { ok: true };
      } catch (err) {
        // fallback to pure local storage
      }
    }

    _ensureAdminUser();
    const users = _getLocalUsers();
    if (users.find(u => u.email === email)) {
      const e = new Error('Email already registered');
      e.status = 400;
      throw e;
    }
    const newUser = { email, password, isAdmin: false };
    users.push(newUser);
    _saveLocalUsers(users);
    window.localStorage.setItem('local_auth_token', 'local_token_' + Date.now());
    window.localStorage.setItem('local_current_user', JSON.stringify({ email, isAdmin: false }));
    setUser({ email, isAdmin: false });
    setIsAuthenticated(true);
    return { ok: true };
  };

  const signInLocal = async (email, password) => {
    // Try server first
    if (appParams.localApiBaseUrl) {
      try {
        const res = await fetch(`${appParams.localApiBaseUrl}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          const err = new Error(data.message || 'Invalid email or password');
          err.status = res.status;
          throw err;
        }
        const data = await res.json();
        window.localStorage.setItem('local_auth_token', data.token || 'local');
        window.localStorage.setItem('local_current_user', JSON.stringify({ email: data.email, isAdmin: data.isAdmin }));
        setUser({ email: data.email, isAdmin: data.isAdmin });
        setIsAuthenticated(true);
        return { ok: true };
      } catch (err) {
        // fallback to local storage
      }
    }

    _ensureAdminUser();
    const users = _getLocalUsers();
    const found = users.find(u => u.email === email && u.password === password);
    if (!found) {
      const e = new Error('Invalid email or password');
      e.status = 400;
      throw e;
    }
    window.localStorage.setItem('local_auth_token', 'local_token_' + Date.now());
    window.localStorage.setItem('local_current_user', JSON.stringify({ email: found.email, isAdmin: !!found.isAdmin }));
    setUser({ email: found.email, isAdmin: !!found.isAdmin });
    setIsAuthenticated(true);
    return { ok: true };
  };

  const logout = (shouldRedirect = true) => {
    setUser(null);
    setIsAuthenticated(false);
    if (typeof window !== 'undefined' && window.localStorage) {
      // Clear local auth tokens (local fallback)
      window.localStorage.removeItem('local_auth_token');
      window.localStorage.removeItem('local_current_user');
      // Also clear any Base44 tokens if present
      window.localStorage.removeItem('base44_access_token');
      window.localStorage.removeItem('token');
    }

    if (!appParams.isConfigured) {
      if (shouldRedirect) {
        window.location.hash = '/';
      }
      return;
    }

    // If Base44 is configured, use SDK logout which handles redirect and cleanup
    if (shouldRedirect) {
      base44.auth.logout(window.location.href);
    } else {
      base44.auth.logout();
    }
  };

  const navigateToLogin = () => {
    if (!appParams.isConfigured || !appParams.appBaseUrl) {
      if (typeof window !== 'undefined') {
        window.location.hash = '/login';
      }
      return;
    }

    // Use the SDK's redirectToLogin method
    base44.auth.redirectToLogin(window.location.href);
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      isAuthenticated, 
      isLoadingAuth,
      isLoadingPublicSettings,
      authError,
      appPublicSettings,
      authChecked,
      logout,
      navigateToLogin,
      checkUserAuth,
      checkAppState,
      // local auth methods
      signIn: signInLocal,
      signUp: signUpLocal
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
