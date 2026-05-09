import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Package, ShoppingCart, Clock, CheckCircle2 } from 'lucide-react';

export default function Dashboard() {
  const { data: products } = useQuery({
    queryKey: ['admin-products'],
    queryFn: () => base44.entities.Product.list(),
    initialData: [],
  });

  const { data: orders } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: () => base44.entities.PreOrder.list('-created_date'),
    initialData: [],
  });

  const pendingOrders = orders.filter(o => o.status === 'pending').length;
  const confirmedOrders = orders.filter(o => o.status === 'confirmed').length;

  const stats = [
    { label: 'Total Products', value: products.length, icon: Package, color: 'bg-blue-100 text-blue-600' },
    { label: 'Total Orders', value: orders.length, icon: ShoppingCart, color: 'bg-accent/20 text-accent' },
    { label: 'Pending', value: pendingOrders, icon: Clock, color: 'bg-yellow-100 text-yellow-600' },
    { label: 'Confirmed', value: confirmedOrders, icon: CheckCircle2, color: 'bg-green-100 text-green-600' },
  ];

  const recentOrders = orders.slice(0, 5);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Overview of your store</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(stat => (
          <Card key={stat.label}>
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${stat.color}`}>
                  <stat.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent Orders</CardTitle>
        </CardHeader>
        <CardContent>
          {recentOrders.length === 0 ? (
            <p className="text-muted-foreground text-sm py-4">No orders yet.</p>
          ) : (
            <div className="space-y-3">
              {recentOrders.map(order => (
                <div key={order.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                  <div>
                    <p className="font-medium text-sm text-foreground">{order.customer_name}</p>
                    <p className="text-xs text-muted-foreground">{order.product_name} · Size {order.selected_size} · {order.selected_color}</p>
                  </div>
                  <span className="text-xs font-medium capitalize px-2 py-1 rounded-md bg-yellow-100 text-yellow-700">
                    {order.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}