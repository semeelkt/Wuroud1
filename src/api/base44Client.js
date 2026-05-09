// @ts-nocheck

import { createClient } from '@base44/sdk';
import { appParams } from '@/lib/app-params';

const { appId, apiKey, token, functionsVersion, appBaseUrl, isConfigured } = appParams;

const createNoopEntity = () => ({
  list: async () => [],
  filter: async () => [],
  get: async () => null,
  create: async (data) => data,
  update: async (_, data) => data,
  delete: async () => null,
});

const createNoopBase44 = () => ({
  auth: {
    me: async () => null,
    logout: () => {},
    redirectToLogin: () => {},
  },
  entities: new Proxy({}, {
    get: () => createNoopEntity(),
  }),
});

// Create a real client only when the Base44 app config is available.
export const base44 = isConfigured
  ? createClient({
      appId,
      token,
      functionsVersion,
      headers: {
        api_key: apiKey,
      },
      requiresAuth: false,
      appBaseUrl,
    })
  : createNoopBase44();
