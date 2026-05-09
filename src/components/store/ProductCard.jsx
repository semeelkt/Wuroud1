import React from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';

const categoryLabels = {
  gents: 'Gents',
  ladies: 'Ladies',
  girls: 'Girls',
  boys: 'Boys',
};

export default function ProductCard({ product, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06 }}
    >
      <Link to={`/product/${product.id}`} className="group block">
        <div className="relative aspect-square rounded-2xl overflow-hidden bg-secondary mb-4">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
              No Image
            </div>
          )}
          <Badge className="absolute top-3 left-3 bg-card/90 backdrop-blur text-foreground text-xs font-medium border-0">
            {categoryLabels[product.category] || product.category}
          </Badge>
        </div>
        <div className="space-y-1">
          <h3 className="font-semibold text-foreground group-hover:text-accent transition-colors line-clamp-1">
            {product.name}
          </h3>
          <p className="text-lg font-bold text-foreground">
            ₹{product.price?.toLocaleString()}
          </p>
        </div>
      </Link>
    </motion.div>
  );
}