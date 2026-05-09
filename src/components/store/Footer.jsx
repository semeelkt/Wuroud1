import React from 'react';
import { ShoppingBag } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5" />
            <span className="font-display text-lg font-bold">Wuroud</span>
          </div>
          <p className="text-sm opacity-70">
            © {new Date().getFullYear()} Wuroud Footwear. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}