import React from 'react';
import { cn } from '@/lib/utils';

export default function SizeColorPicker({ sizes, selectedSize, selectedColor, onSizeChange, onColorChange }) {
  const currentSizeData = sizes?.find(s => s.size === selectedSize);
  const availableColors = currentSizeData?.colors || [];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold text-foreground mb-3 uppercase tracking-wider">
          Size {selectedSize && <span className="text-accent">— {selectedSize}</span>}
        </p>
        <div className="flex flex-wrap gap-2">
          {sizes?.map(s => (
            <button
              key={s.size}
              onClick={() => {
                onSizeChange(s.size);
                onColorChange('');
              }}
              className={cn(
                "h-11 min-w-[3rem] px-4 rounded-lg border-2 text-sm font-medium transition-all",
                selectedSize === s.size
                  ? "border-accent bg-accent text-accent-foreground"
                  : "border-border bg-card text-foreground hover:border-foreground/30"
              )}
            >
              {s.size}
            </button>
          ))}
        </div>
      </div>

      {selectedSize && availableColors.length > 0 && (
        <div>
          <p className="text-sm font-semibold text-foreground mb-3 uppercase tracking-wider">
            Color {selectedColor && <span className="text-accent">— {selectedColor}</span>}
          </p>
          <div className="flex flex-wrap gap-2">
            {availableColors.map(color => (
              <button
                key={color}
                onClick={() => onColorChange(color)}
                className={cn(
                  "h-11 px-5 rounded-lg border-2 text-sm font-medium transition-all capitalize",
                  selectedColor === color
                    ? "border-accent bg-accent text-accent-foreground"
                    : "border-border bg-card text-foreground hover:border-foreground/30"
                )}
              >
                {color}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}