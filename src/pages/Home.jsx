import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import Navbar from '@/components/store/Navbar';
import HeroBanner from '@/components/store/HeroBanner';
import ProductCard from '@/components/store/ProductCard';
import Footer from '@/components/store/Footer';
import { Loader2, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { appParams } from '@/lib/app-params';

export default function Home() {
  const [searchParams] = useSearchParams();
  const category = searchParams.get('category');
  const [search, setSearch] = useState('');

  const { data: products, isLoading } = useQuery({
    queryKey: ['products', category],
    queryFn: async () => {
      if (appParams.localApiBaseUrl) {
        try {
          const res = await fetch(`${appParams.localApiBaseUrl}/products`);
          if (res.ok) {
            const list = await res.json();
            return category ? list.filter(p => p.category === category && p.is_active) : list.filter(p => p.is_active);
          }
        } catch (e) {
          // ignore and fallback
        }
      }
      return category
        ? base44.entities.Product.filter({ category, is_active: true })
        : base44.entities.Product.filter({ is_active: true });
    },
    initialData: [],
  });

  const categoryLabels = {
    gents: 'Gents',
    ladies: 'Ladies',
    girls: 'Girls',
    boys: 'Boys',
  };

  const filtered = products.filter(p =>
    p.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroBanner />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground">
            {category ? categoryLabels[category] : 'All'} Collection
          </h2>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search products..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>
        <p className="text-sm text-muted-foreground mb-6">{filtered.length} {filtered.length === 1 ? 'product' : 'products'}</p>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground text-lg">No products found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {filtered.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}