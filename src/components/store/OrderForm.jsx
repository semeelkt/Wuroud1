import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Loader2, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';

export default function OrderForm({ onSubmit, isSubmitting, isSuccess, defaultEmail = '' }) {
  const [form, setForm] = useState({
    customer_name: '',
    customer_phone: '',
    customer_email: defaultEmail,
    pickup_date: '',
    pickup_time: '',
    notes: '',
  });

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  // Min date = today
  const today = new Date().toISOString().split('T')[0];

  if (isSuccess) {
    return (
      <div className="text-center py-8 space-y-4">
        <div className="h-16 w-16 mx-auto bg-green-100 rounded-full flex items-center justify-center">
          <CheckCircle2 className="h-8 w-8 text-green-600" />
        </div>
        <h3 className="text-xl font-bold text-foreground">Pre-Order Placed!</h3>
        <p className="text-muted-foreground">Please pick up your order on your chosen date. If not picked up within 1 week, the order will be automatically cancelled.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-lg font-bold text-foreground">Your Details</h3>

      {/* Pickup notice */}
      <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm">
        <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
        <p className="text-amber-800">
          <span className="font-semibold">Important:</span> This is a store pickup order. If not picked up within <span className="font-semibold">1 week</span> of your chosen date, the order will be <span className="font-semibold">automatically cancelled</span>.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="name">Full Name *</Label>
        <Input
          id="name"
          placeholder="Enter your full name"
          value={form.customer_name}
          onChange={e => handleChange('customer_name', e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="phone">Phone Number *</Label>
        <Input
          id="phone"
          placeholder="Enter your phone number"
          value={form.customer_phone}
          onChange={e => handleChange('customer_phone', e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email (optional)</Label>
        <Input
          id="email"
          type="email"
          placeholder="Enter your email"
          value={form.customer_email}
          onChange={e => handleChange('customer_email', e.target.value)}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="pickup_date">Pickup Date *</Label>
          <Input
            id="pickup_date"
            type="date"
            min={today}
            value={form.pickup_date}
            onChange={e => handleChange('pickup_date', e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="pickup_time">Pickup Time *</Label>
          <Input
            id="pickup_time"
            type="time"
            value={form.pickup_time}
            onChange={e => handleChange('pickup_time', e.target.value)}
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes (optional)</Label>
        <Textarea
          id="notes"
          placeholder="Any special requests?"
          value={form.notes}
          onChange={e => handleChange('notes', e.target.value)}
          rows={2}
        />
      </div>

      <Button type="submit" className="w-full h-12 bg-accent hover:bg-accent/90 text-accent-foreground font-semibold text-base" disabled={isSubmitting}>
        {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Place Pre-Order'}
      </Button>
    </form>
  );
}