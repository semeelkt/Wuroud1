import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Phone, Mail, Calendar, Clock, MessageSquare, CheckCircle2, XCircle } from 'lucide-react';
import { format } from 'date-fns';

const statusStyles = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
  picked_up: 'bg-blue-100 text-blue-700',
};

export default function Orders() {
  const queryClient = useQueryClient();

  const { data: orders, isLoading } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: () => base44.entities.PreOrder.list('-created_date'),
    initialData: [],
  });

  const { data: products } = useQuery({
    queryKey: ['admin-products'],
    queryFn: () => base44.entities.Product.list(),
    initialData: [],
  });

  const getProductCodes = (order) => {
    const product = products.find(p => p.id === order.product_id);
    return {
      autoCode: order.product_code || product?.product_code || '',
      customCode: order.custom_code || product?.custom_code || '',
    };
  };

  const updateStatus = async (orderId, status) => {
    await base44.entities.PreOrder.update(orderId, { status });
    queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Pre-Orders</h1>
        <p className="text-muted-foreground mt-1">{orders.length} orders</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
      ) : orders.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-muted-foreground">No orders yet.</CardContent></Card>
      ) : (
        <div className="grid gap-4">
          {orders.map(order => {
            const { autoCode, customCode } = getProductCodes(order);
            const status = order.status || 'pending';
            return (
              <Card key={order.id}>
                <CardContent className="p-5 space-y-4">
                  {/* Header */}
                  <div className="flex items-start justify-between flex-wrap gap-3">
                    <div>
                      <h3 className="font-semibold text-foreground text-lg">{order.customer_name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {order.created_date ? format(new Date(order.created_date), 'MMM d, yyyy h:mm a') : ''}
                      </p>
                    </div>
                    <span className={`text-xs font-semibold px-3 py-1.5 rounded-full capitalize ${statusStyles[status]}`}>
                      {status.replace('_', ' ')}
                    </span>
                  </div>

                  {/* Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div className="bg-secondary/50 rounded-lg p-3 space-y-1">
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Product</p>
                      <p className="font-medium">{order.product_name}</p>
                      {autoCode && <p className="text-muted-foreground">Auto Code: <span className="font-mono text-foreground">{autoCode}</span></p>}
                      {customCode && <p className="text-muted-foreground">Custom Code: <span className="font-mono font-semibold text-accent">{customCode}</span></p>}
                      <p className="text-muted-foreground">Size: {order.selected_size} · Color: <span className="capitalize">{order.selected_color}</span></p>
                    </div>
                    <div className="bg-secondary/50 rounded-lg p-3 space-y-1.5">
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Contact & Pickup</p>
                      {order.customer_phone && (
                        <p className="flex items-center gap-2"><Phone className="h-3 w-3 text-muted-foreground" />{order.customer_phone}</p>
                      )}
                      {order.customer_email && (
                        <p className="flex items-center gap-2"><Mail className="h-3 w-3 text-muted-foreground" />{order.customer_email}</p>
                      )}
                      {order.pickup_date && (
                        <p className="flex items-center gap-2"><Calendar className="h-3 w-3 text-muted-foreground" />
                          {format(new Date(order.pickup_date), 'MMM d, yyyy')}
                        </p>
                      )}
                      {order.pickup_time && (
                        <p className="flex items-center gap-2"><Clock className="h-3 w-3 text-muted-foreground" />{order.pickup_time}</p>
                      )}
                    </div>
                  </div>

                  {order.notes && (
                    <div className="flex items-start gap-2 text-sm text-muted-foreground bg-yellow-50 rounded-lg p-3">
                      <MessageSquare className="h-3 w-3 mt-0.5 flex-shrink-0" />
                      <p>{order.notes}</p>
                    </div>
                  )}

                  {/* Admin Actions */}
                  {status !== 'picked_up' && (
                    <div className="flex gap-2 pt-1">
                      {status !== 'confirmed' && (
                        <Button
                          size="sm"
                          onClick={() => updateStatus(order.id, 'confirmed')}
                          className="bg-green-600 hover:bg-green-700 text-white gap-1.5"
                        >
                          <CheckCircle2 className="h-4 w-4" /> Confirm
                        </Button>
                      )}
                      {status === 'confirmed' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateStatus(order.id, 'picked_up')}
                          className="gap-1.5"
                        >
                          Mark Picked Up
                        </Button>
                      )}
                      {status !== 'cancelled' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateStatus(order.id, 'cancelled')}
                          className="text-destructive border-destructive hover:bg-destructive/10 gap-1.5"
                        >
                          <XCircle className="h-4 w-4" /> Cancel
                        </Button>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}