// @ts-nocheck

import { createClient } from '@supabase/supabase-js';
import { base44 } from '@/api/base44Client';
import { appParams } from '@/lib/app-params';

const jsonHeaders = { 'Content-Type': 'application/json' };

const supabase = appParams.supabaseUrl && appParams.supabaseAnonKey
  ? createClient(appParams.supabaseUrl, appParams.supabaseAnonKey)
  : null;

const hasLocalApi = Boolean(appParams.localApiBaseUrl);
const hasSupabase = Boolean(supabase);

const request = async (path, options = {}) => {
  const response = await fetch(`${appParams.localApiBaseUrl}${path}`, {
    ...options,
    headers: {
      ...jsonHeaders,
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    const error = new Error(data.message || `Request failed: ${response.status}`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return response.json();
};

const sortNewestFirst = (items) => {
  return [...items].sort((a, b) => {
    const aTime = new Date(a.created_date || a.updated_date || 0).getTime();
    const bTime = new Date(b.created_date || b.updated_date || 0).getTime();
    return bTime - aTime;
  });
};

const supabaseError = (error) => {
  const wrapped = new Error(error?.message || 'Supabase request failed');
  wrapped.data = error;
  return wrapped;
};

export const storeApi = {
  async listProducts() {
    if (hasSupabase) {
      const { data, error } = await supabase.from('products').select('*').order('created_date', { ascending: false });
      if (error) throw supabaseError(error);
      return data || [];
    }
    if (hasLocalApi) {
      const products = await request('/products');
      return sortNewestFirst(products);
    }
    return base44.entities.Product.list('-created_date');
  },

  async getProduct(productId) {
    if (hasSupabase) {
      const { data, error } = await supabase.from('products').select('*').eq('id', productId).maybeSingle();
      if (error) throw supabaseError(error);
      return data;
    }
    if (hasLocalApi) {
      return request(`/products/${productId}`);
    }
    const products = await base44.entities.Product.filter({ id: productId });
    return products[0];
  },

  async createProduct(data) {
    if (hasSupabase) {
      const payload = { ...data, created_date: data.created_date || new Date().toISOString() };
      const { data: created, error } = await supabase.from('products').insert(payload).select().single();
      if (error) throw supabaseError(error);
      return created;
    }
    if (hasLocalApi) {
      return request('/products', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    }
    return base44.entities.Product.create(data);
  },

  async updateProduct(productId, data) {
    if (hasSupabase) {
      const payload = { ...data, updated_date: new Date().toISOString() };
      const { data: updated, error } = await supabase.from('products').update(payload).eq('id', productId).select().single();
      if (error) throw supabaseError(error);
      return updated;
    }
    if (hasLocalApi) {
      return request(`/products/${productId}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    }
    return base44.entities.Product.update(productId, data);
  },

  async deleteProduct(productId) {
    if (hasSupabase) {
      const { error } = await supabase.from('products').delete().eq('id', productId);
      if (error) throw supabaseError(error);
      return null;
    }
    if (hasLocalApi) {
      return request(`/products/${productId}`, {
        method: 'DELETE',
      });
    }
    return base44.entities.Product.delete(productId);
  },

  async listOrders() {
    if (hasSupabase) {
      const { data, error } = await supabase.from('pre_orders').select('*').order('created_date', { ascending: false });
      if (error) throw supabaseError(error);
      return data || [];
    }
    if (hasLocalApi) {
      return request('/orders');
    }
    return base44.entities.PreOrder.list('-created_date');
  },

  async createOrder(data) {
    if (hasSupabase) {
      const payload = { ...data, created_date: data.created_date || new Date().toISOString() };
      const { data: created, error } = await supabase.from('pre_orders').insert(payload).select().single();
      if (error) throw supabaseError(error);
      return created;
    }
    if (hasLocalApi) {
      return request('/orders', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    }
    return base44.entities.PreOrder.create(data);
  },

  async updateOrder(orderId, data) {
    if (hasSupabase) {
      const payload = { ...data, updated_date: new Date().toISOString() };
      const { data: updated, error } = await supabase.from('pre_orders').update(payload).eq('id', orderId).select().single();
      if (error) throw supabaseError(error);
      return updated;
    }
    if (hasLocalApi) {
      return request(`/orders/${orderId}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      });
    }
    return base44.entities.PreOrder.update(orderId, data);
  },

  async getOrdersByEmail(email) {
    if (hasSupabase) {
      const { data, error } = await supabase.from('pre_orders').select('*').order('created_date', { ascending: false });
      if (error) throw supabaseError(error);
      return sortNewestFirst((data || []).filter((order) => {
        const createdByEmail = typeof order.created_by === 'string' ? order.created_by : order.created_by?.email;
        return createdByEmail === email || order.customer_email === email;
      }));
    }
    if (hasLocalApi) {
      const orders = await request(`/users/${encodeURIComponent(email)}/orders`);
      return sortNewestFirst(orders);
    }
    const orders = await base44.entities.PreOrder.list('-created_date');
    return orders.filter((order) => {
      const createdByEmail = typeof order.created_by === 'string' ? order.created_by : order.created_by?.email;
      return createdByEmail === email || order.customer_email === email;
    });
  },

  async getCurrentUser() {
    if (!hasLocalApi) {
      return base44.auth.me();
    }

    try {
      const storedUser = window.localStorage.getItem('local_current_user');
      return storedUser ? JSON.parse(storedUser) : null;
    } catch {
      return null;
    }
  },
};
