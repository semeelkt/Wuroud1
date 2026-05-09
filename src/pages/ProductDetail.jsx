// @ts-nocheck

import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import Navbar from '@/components/store/Navbar';
import Footer from '@/components/store/Footer';
import SizeColorPicker from '@/components/store/SizeColorPicker';
import OrderForm from '@/components/store/OrderForm';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { appParams } from '@/lib/app-params';

const categoryLabels = { gents: 'Gents', ladies: 'Ladies', girls: 'Girls', boys: 'Boys' };

export default function ProductDetail() {
  const { id: productId } = useParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [activeImg, setActiveImg] = useState(0);

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', productId],
    queryFn: async () => {
      if (appParams.localApiBaseUrl) {
        try {
          const res = await fetch(`${appParams.localApiBaseUrl}/products/${productId}`);
          if (res.ok) {
            return await res.json();
          }
        } catch (e) {
          // ignore and fallback
        }
      }

      // Fallback to Base44 SDK
      const products = await base44.entities.Product.filter({ id: productId });
      return products[0];
    },
    enabled: !!productId,
  });

  const orderMutation = useMutation({
    mutationFn: async (orderData) => {
      if (appParams.localApiBaseUrl) {
        try {
          const res = await fetch(`${appParams.localApiBaseUrl}/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...orderData, email: orderData.customer_email })
          });
          if (res.ok) return await res.json();
        } catch (e) {
          // ignore and fallback
        }
      }
      // Fallback to Base44 SDK
      return await base44.entities.PreOrder.create(orderData);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['my-orders'], refetchType: 'active' });
    },
  });

  const handleOrder = (formData) => {
    const accountEmail = user?.email || '';
    const customerEmail = formData.customer_email || accountEmail;

    orderMutation.mutate({
      product_id: product.id,
      product_name: product.name,
      product_code: product.product_code || '',
      custom_code: product.custom_code || '',
      selected_size: selectedSize,
      selected_color: selectedColor,
      customer_name: formData.customer_name,
      customer_phone: formData.customer_phone,
      customer_email: customerEmail,
      created_by: accountEmail,
      pickup_date: formData.pickup_date,
      pickup_time: formData.pickup_time,
      notes: formData.notes,
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex justify-center py-40">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="text-center py-40">
          <p className="text-muted-foreground text-lg">Product not found.</p>
          <Link to="/" className="text-accent font-medium mt-4 inline-block">Go back</Link>
        </div>
      </div>
    );
  }

  // Build image gallery
  const images = [product.image_url, ...(product.image_urls || [])].filter(Boolean);
  const hasImages = images.length > 0;

  const canProceed = selectedSize && selectedColor;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8">
          <ArrowLeft className="h-4 w-4" /> Back to collection
        </Link>

        <div className="grid md:grid-cols-2 gap-8 lg:gap-16">
          {/* Image Gallery */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-3"
          >
            {/* Main Image */}
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-secondary">
              {hasImages ? (
                <img
                  src={images[activeImg]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground text-lg">
                  No Image
                </div>
              )}
              {/* Prev/Next arrows when multiple images */}
              {images.length > 1 && (
                <>
                  <button
                    onClick={() => setActiveImg(i => (i - 1 + images.length) % images.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-1.5 shadow transition-all"
                  >
                    <ChevronLeft className="h-5 w-5 text-foreground" />
                  </button>
                  <button
                    onClick={() => setActiveImg(i => (i + 1) % images.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-1.5 shadow transition-all"
                  >
                    <ChevronRight className="h-5 w-5 text-foreground" />
                  </button>
                  {/* Dot indicators */}
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                    {images.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setActiveImg(i)}
                        className={`w-2 h-2 rounded-full transition-all ${i === activeImg ? 'bg-white w-4' : 'bg-white/50'}`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Thumbnail strip */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.map((url, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImg(i)}
                    className={`flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${
                      i === activeImg ? 'border-accent' : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Product Info */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="space-y-6"
          >
            <div>
              <Badge variant="secondary" className="mb-3">
                {categoryLabels[product.category]}
              </Badge>
              <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">
                {product.name}
              </h1>
              <p className="text-3xl font-bold text-foreground">
                ₹{product.price?.toLocaleString()}
              </p>
            </div>

            {product.description && (
              <p className="text-muted-foreground leading-relaxed">{product.description}</p>
            )}

            {(product.product_code || product.custom_code) && (
              <div className="text-sm text-muted-foreground space-y-0.5">
                {product.custom_code && <p>Code: <span className="font-mono font-semibold text-foreground">{product.custom_code}</span></p>}
                {product.product_code && <p>Ref: <span className="font-mono text-foreground">{product.product_code}</span></p>}
              </div>
            )}

            <div className="border-t border-border pt-6">
              <SizeColorPicker
                sizes={product.sizes || []}
                selectedSize={selectedSize}
                selectedColor={selectedColor}
                onSizeChange={setSelectedSize}
                onColorChange={setSelectedColor}
              />
            </div>

            {canProceed && !showForm && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <button
                  onClick={() => setShowForm(true)}
                  className="w-full h-14 rounded-xl bg-accent hover:bg-accent/90 text-accent-foreground font-semibold text-base transition-colors"
                >
                  Pre-Order Now
                </button>
              </motion.div>
            )}

            {showForm && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="border-t border-border pt-6"
              >
                <div className="bg-secondary/50 rounded-xl p-4 mb-4 text-sm">
                  <p className="font-medium text-foreground">Your Selection:</p>
                  <p className="text-muted-foreground">
                    Size: <span className="text-foreground font-medium">{selectedSize}</span> ·
                    Color: <span className="text-foreground font-medium capitalize">{selectedColor}</span>
                  </p>
                </div>
                <OrderForm
                  defaultEmail={user?.email || ''}
                  onSubmit={handleOrder}
                  isSubmitting={orderMutation.isPending}
                  isSuccess={orderMutation.isSuccess}
                />
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>

      <Footer />
    </div>
  );
}