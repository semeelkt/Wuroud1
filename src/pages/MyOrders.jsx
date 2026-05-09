// @ts-nocheck

import React, { useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
import Navbar from '@/components/store/Navbar';
import Footer from '@/components/store/Footer';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, Package, ArrowLeft, Calendar, Clock, CheckCircle2, XCircle, AlertCircle, Hourglass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';

const statusConfig = {
  pending: { label: 'Pending Confirmation', color: 'bg-yellow-100 text-yellow-700', icon: Hourglass },
  confirmed: { label: 'Confirmed — Please Pick Up', color: 'bg-green-100 text-green-700', icon: CheckCircle2 },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-700', icon: XCircle },
  picked_up: { label: 'Picked Up', color: 'bg-blue-100 text-blue-700', icon: CheckCircle2 },
};

export default function MyOrders() {
  const { user, isLoadingAuth } = useAuth();

  const { data: orders, isLoading, refetch } = useQuery({
    queryKey: ['my-orders', user?.email],
    queryFn: async () => {
      const allOrders = await base44.entities.PreOrder.list('-created_date');
      return allOrders.filter((order) => {
        const createdByEmail = typeof order.created_by === 'string'
          ? order.created_by
          : order.created_by?.email;
        return createdByEmail === user.email || order.customer_email === user.email;
      });
    },
    enabled: !!user,
    initialData: [],
    staleTime: 0,
    refetchOnMount: true,
  });

  useEffect(() => {
    if (user?.email) {
      refetch();
    }
  }, [user?.email, refetch]);

  if (isLoadingAuth) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex justify-center py-40"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-md mx-auto text-center py-40 px-4">
          <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-foreground mb-2">Login to view your orders</h2>
          <p className="text-muted-foreground mb-6">Sign in to track your pre-order history.</p>
          <button
            onClick={() => window.location.hash = '/login'}
            className="px-6 py-3 rounded-xl bg-accent text-accent-foreground font-semibold hover:bg-accent/90 transition-colors"
          >
            Login / Sign Up
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8">
          <ArrowLeft className="h-4 w-4" /> Back to store
        </Link>

        <h1 className="text-2xl font-bold text-foreground mb-2">My Pre-Orders</h1>
        <p className="text-muted-foreground mb-2">Logged in as {user.email}</p>

        {/* Notice */}
        <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm mb-8">
          <AlertCircle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
          <p className="text-amber-800">Orders not picked up within <span className="font-semibold">1 week</span> of the pickup date will be automatically cancelled.</p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
        ) : orders.length === 0 ? (
          <div className="text-center py-20">
            <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg font-medium text-foreground">No orders yet</p>
            <p className="text-muted-foreground mt-1">Browse our collection and place your first pre-order!</p>
            <Link to="/" className="inline-block mt-4 text-accent font-medium hover:underline">Shop Now →</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map(order => {
              const status = order.status || 'pending';
              const cfg = statusConfig[status] || statusConfig.pending;
              const Icon = cfg.icon;
              return (
                <Card key={order.id}>
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div>
                        <h3 className="font-semibold text-foreground text-base">{order.product_name}</h3>
                        <p className="text-sm text-muted-foreground mt-0.5">
                          Size: <span className="text-foreground font-medium">{order.selected_size}</span> ·
                          Color: <span className="text-foreground font-medium capitalize">{order.selected_color}</span>
                        </p>
                        {order.created_date && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Ordered {format(new Date(order.created_date), 'MMM d, yyyy')}
                          </p>
                        )}
                      </div>
                      <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full ${cfg.color}`}>
                        <Icon className="h-3.5 w-3.5" />
                        {cfg.label}
                      </span>
                    </div>

                    {(order.pickup_date || order.pickup_time) && (
                      <div className="flex items-center gap-4 text-sm bg-secondary/50 rounded-lg p-3">
                        {order.pickup_date && (
                          <span className="flex items-center gap-1.5 text-muted-foreground">
                            <Calendar className="h-3.5 w-3.5" />
                            {format(new Date(order.pickup_date), 'MMM d, yyyy')}
                          </span>
                        )}
                        {order.pickup_time && (
                          <span className="flex items-center gap-1.5 text-muted-foreground">
                            <Clock className="h-3.5 w-3.5" />
                            {order.pickup_time}
                          </span>
                        )}
                      </div>
                    )}

                    {status === 'cancelled' && (
                      <p className="text-xs text-red-600 bg-red-50 rounded-lg p-3">
                        This order has been cancelled. Please contact the store for more information.
                      </p>
                    )}
                    {status === 'confirmed' && (
                      <p className="text-xs text-green-700 bg-green-50 rounded-lg p-3">
                        Your order is confirmed! Please visit the store on your chosen date to pick it up. Remember: orders not picked up within 1 week will be cancelled.
                      </p>
                    )}

                    {order.notes && (
                      <p className="text-sm text-muted-foreground">Note: {order.notes}</p>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}