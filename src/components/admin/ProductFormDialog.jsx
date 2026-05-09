import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Plus, Trash2, Loader2, Upload, X } from 'lucide-react';
import { base44 } from '@/api/base44Client';

function generateCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = 'SA-';
  for (let i = 0; i < 6; i++) code += chars.charAt(Math.floor(Math.random() * chars.length));
  return code;
}

export default function ProductFormDialog({ open, onOpenChange, product, onSave }) {
  const isEdit = !!product;
  const [form, setForm] = useState({
    name: '', category: 'gents', description: '', price: '',
    image_url: '', image_urls: [], product_code: generateCode(), custom_code: '',
    sizes: [{ size: '', colors: [''] }], is_active: true,
  });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name || '',
        category: product.category || 'gents',
        description: product.description || '',
        price: product.price || '',
        image_url: product.image_url || '',
        image_urls: product.image_urls || [],
        product_code: product.product_code || '',
        custom_code: product.custom_code || '',
        sizes: product.sizes?.length ? product.sizes : [{ size: '', colors: [''] }],
        is_active: product.is_active !== false,
      });
    } else {
      setForm({
        name: '', category: 'gents', description: '', price: '',
        image_url: '', image_urls: [], product_code: generateCode(), custom_code: '',
        sizes: [{ size: '', colors: [''] }], is_active: true,
      });
    }
  }, [product, open]);

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    for (const file of files) {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setForm(prev => {
        if (!prev.image_url) {
          return { ...prev, image_url: file_url };
        }
        return { ...prev, image_urls: [...prev.image_urls, file_url] };
      });
    }
    setUploading(false);
  };

  const removeImage = (url) => {
    setForm(prev => {
      if (prev.image_url === url) {
        const rest = prev.image_urls;
        return { ...prev, image_url: rest[0] || '', image_urls: rest.slice(1) };
      }
      return { ...prev, image_urls: prev.image_urls.filter(u => u !== url) };
    });
  };

  const updateSize = (index, field, value) => {
    const newSizes = [...form.sizes];
    newSizes[index] = { ...newSizes[index], [field]: value };
    setForm(prev => ({ ...prev, sizes: newSizes }));
  };

  const addSize = () => setForm(prev => ({ ...prev, sizes: [...prev.sizes, { size: '', colors: [''] }] }));
  const removeSize = (index) => setForm(prev => ({ ...prev, sizes: prev.sizes.filter((_, i) => i !== index) }));

  const updateColor = (sizeIndex, colorIndex, value) => {
    const newSizes = [...form.sizes];
    newSizes[sizeIndex].colors[colorIndex] = value;
    setForm(prev => ({ ...prev, sizes: newSizes }));
  };
  const addColor = (sizeIndex) => {
    const newSizes = [...form.sizes];
    newSizes[sizeIndex].colors.push('');
    setForm(prev => ({ ...prev, sizes: newSizes }));
  };
  const removeColor = (sizeIndex, colorIndex) => {
    const newSizes = [...form.sizes];
    newSizes[sizeIndex].colors = newSizes[sizeIndex].colors.filter((_, i) => i !== colorIndex);
    setForm(prev => ({ ...prev, sizes: newSizes }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const cleanedSizes = form.sizes
      .filter(s => s.size.trim())
      .map(s => ({ size: s.size.trim(), colors: s.colors.filter(c => c.trim()) }));
    const data = { ...form, price: Number(form.price), sizes: cleanedSizes };
    await onSave(data, isEdit ? product.id : null);
    setSaving(false);
    onOpenChange(false);
  };

  const allImages = [form.image_url, ...form.image_urls].filter(Boolean);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Product' : 'Add New Product'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Product Name *</Label>
              <Input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required />
            </div>
            <div className="space-y-2">
              <Label>Category *</Label>
              <Select value={form.category} onValueChange={v => setForm(p => ({ ...p, category: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="gents">Gents</SelectItem>
                  <SelectItem value="ladies">Ladies</SelectItem>
                  <SelectItem value="girls">Girls</SelectItem>
                  <SelectItem value="boys">Boys</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} rows={2} />
          </div>

          <div className="space-y-2">
            <Label>Price (₹) *</Label>
            <Input type="number" value={form.price} onChange={e => setForm(p => ({ ...p, price: e.target.value }))} required className="w-48" />
          </div>

          {/* Multi-image upload */}
          <div className="space-y-2">
            <Label>Product Images <span className="text-muted-foreground text-xs">(first image is the main one)</span></Label>
            <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-border cursor-pointer hover:bg-secondary transition-colors text-sm w-fit">
              <Upload className="h-4 w-4" />
              {uploading ? 'Uploading...' : 'Upload Images (select multiple)'}
              <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageUpload} disabled={uploading} />
            </label>
            {allImages.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {allImages.map((url, i) => (
                  <div key={i} className="relative group">
                    <img src={url} className="h-16 w-16 rounded-lg object-cover border border-border" />
                    {i === 0 && (
                      <span className="absolute bottom-0 left-0 right-0 text-center text-[9px] bg-accent text-accent-foreground rounded-b-lg leading-4">Main</span>
                    )}
                    <button
                      type="button"
                      onClick={() => removeImage(url)}
                      className="absolute -top-1.5 -right-1.5 bg-destructive text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Auto Code</Label>
              <Input value={form.product_code} readOnly className="bg-muted" />
            </div>
            <div className="space-y-2">
              <Label>Custom Code (optional)</Label>
              <Input value={form.custom_code} onChange={e => setForm(p => ({ ...p, custom_code: e.target.value }))} placeholder="Enter custom code" />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-base font-semibold">Sizes & Colors</Label>
              <Button type="button" variant="outline" size="sm" onClick={addSize}>
                <Plus className="h-3 w-3 mr-1" /> Add Size
              </Button>
            </div>

            {form.sizes.map((sizeItem, si) => (
              <div key={si} className="p-4 rounded-xl bg-secondary/50 space-y-3">
                <div className="flex items-center gap-2">
                  <Input
                    placeholder="Size (e.g. 8, 9, 10)"
                    value={sizeItem.size}
                    onChange={e => updateSize(si, 'size', e.target.value)}
                    className="w-32"
                  />
                  <span className="text-xs text-muted-foreground flex-1">Colors:</span>
                  {form.sizes.length > 1 && (
                    <Button type="button" variant="ghost" size="icon" onClick={() => removeSize(si)} className="h-8 w-8">
                      <Trash2 className="h-3 w-3 text-destructive" />
                    </Button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {sizeItem.colors.map((color, ci) => (
                    <div key={ci} className="flex items-center gap-1">
                      <Input
                        placeholder="Color"
                        value={color}
                        onChange={e => updateColor(si, ci, e.target.value)}
                        className="w-28 h-8 text-sm"
                      />
                      {sizeItem.colors.length > 1 && (
                        <button type="button" onClick={() => removeColor(si, ci)} className="text-destructive hover:text-destructive/80">
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  ))}
                  <Button type="button" variant="outline" size="sm" className="h-8" onClick={() => addColor(si)}>
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <Switch checked={form.is_active} onCheckedChange={v => setForm(p => ({ ...p, is_active: v }))} />
            <Label>Active (visible in store)</Label>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" className="bg-accent hover:bg-accent/90 text-accent-foreground" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : isEdit ? 'Update Product' : 'Add Product'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}