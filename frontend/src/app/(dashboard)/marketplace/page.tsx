'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Plus, Trash2, Search, X, CheckCircle, Phone, Eye } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProductItem {
  id: number;
  name: string;
  category: 'Seeds' | 'Fertilizer' | 'Machinery' | 'Pesticides' | 'Organic';
  price: number;
  unit: string;
  seller: string;
  location: string;
  description: string;
  certified: boolean;
  emoji: string;
}

const initialProducts: ProductItem[] = [
  { id: 1, name: 'Pusa Basmati 1121 Certified Seed (20kg)', category: 'Seeds', price: 950, unit: 'bag', seller: 'Ludhiana Seeds Cooperative', location: 'Ludhiana', description: 'Certified high-yield basmati seeds with 98% germination rate.', certified: true, emoji: '🌾' },
  { id: 2, name: 'Organic Bio-NPK Booster (45kg)', category: 'Fertilizer', price: 380, unit: 'bag', seller: 'Govt Agri Subsidy Shop', location: 'Ludhiana Center', description: 'Concentrated organic bio-fertilizer for nitrogen and root vitality.', certified: true, emoji: '🌱' },
  { id: 3, name: 'Heavy Duty Rotavator Tractor Lease', category: 'Machinery', price: 1200, unit: 'day', seller: 'Baldev Farm Equipments', location: 'Sahnewal', description: 'Soil preparation tiller, compatible with 45+ HP tractors.', certified: false, emoji: '🚜' },
  { id: 4, name: 'Tilt Fungicide (Propiconazole 25 EC)', category: 'Pesticides', price: 480, unit: 'bottle', seller: 'Punjab Agri Chemicals', location: 'Khanna', description: 'Fungal protector recommended for yellow rust infections in Wheat.', certified: false, emoji: '🧪' },
  { id: 5, name: 'PBW 677 Wheat Seeds', category: 'Seeds', price: 820, unit: 'bag', seller: 'Punjab Agri University', location: 'Ludhiana', description: 'Rust resistant high-yielding rabi season wheat varieties.', certified: true, emoji: '🌾' },
  { id: 6, name: 'Neem Oil Bio-Pesticide (1L)', category: 'Organic', price: 350, unit: 'liter', seller: 'Green Earth Organics', location: 'Patiala', description: '100% cold-pressed neem oil for organic pest management.', certified: true, emoji: '🌿' },
  { id: 7, name: 'Urea Granules (50kg)', category: 'Fertilizer', price: 266, unit: 'bag', seller: 'IFFCO Retail', location: 'Jalandhar', description: 'Standard nitrogen fertilizer for healthy vegetative growth.', certified: false, emoji: '🧪' },
  { id: 8, name: 'Drip Irrigation Kit (1 Acre)', category: 'Machinery', price: 4500, unit: 'kit', seller: 'Jain Irrigation Systems', location: 'Moga', description: 'Complete micro-irrigation system to save water and boost yield.', certified: true, emoji: '💧' },
  { id: 9, name: 'Trichoderma Viride Bio-Fungicide', category: 'Organic', price: 250, unit: 'kg', seller: 'AgriBio Solutions', location: 'Sangrur', description: 'Eco-friendly bio-fungicide for soil-borne disease prevention.', certified: true, emoji: '🦠' },
  { id: 10, name: 'Hybrid Tomato Seeds (F1)', category: 'Seeds', price: 120, unit: 'packet', seller: 'National Seeds Corp', location: 'Chandigarh', description: 'High-yielding, disease-resistant hybrid tomato seeds.', certified: false, emoji: '🍅' },
];

export default function MarketplacePage() {
  const [products] = useState<ProductItem[]>(initialProducts);
  const [cart, setCart] = useState<{ product: ProductItem; quantity: number }[]>([]);
  const [selectedCat, setSelectedCat] = useState<'All' | 'Seeds' | 'Fertilizer' | 'Machinery' | 'Pesticides' | 'Organic'>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [showCartDrawer, setShowCartDrawer] = useState(false);

  const addToCart = (product: ProductItem) => {
    setCart(prev => {
      const idx = prev.findIndex(item => item.product.id === product.id);
      if (idx > -1) {
        const updated = [...prev];
        updated[idx].quantity += 1;
        return updated;
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const removeFromCart = (id: number) => {
    setCart(prev => prev.filter(item => item.product.id !== id));
  };

  const filteredProducts = products.filter(p => {
    const catMatch = selectedCat === 'All' || p.category === selectedCat;
    const searchMatch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.seller.toLowerCase().includes(searchTerm.toLowerCase());
    return catMatch && searchMatch;
  });

  const cartTotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="min-h-screen bg-[#0A0F0D] text-[#F0EDE8] pb-24">
      {/* Header Section */}
      <header className="px-6 pt-8 pb-6 border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1">Direct Market</p>
            <h1 className="text-2xl font-bold text-[#F0EDE8] text-balance">Marketplace</h1>
            <p className="text-sm text-[#9BA89D] text-pretty mt-0.5">Buy directly from farmers. No middlemen.</p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[#5C6B5F]" />
              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full bg-[#141B15] border border-white/[0.09] rounded-xl pl-9 pr-4 py-3 text-[#F0EDE8] text-sm placeholder:text-[#5C6B5F] outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20 transition-colors duration-200"
              />
            </div>
            <button
              aria-label="View Cart"
              onClick={() => setShowCartDrawer(true)}
              className="relative flex items-center justify-center size-[46px] rounded-xl bg-[#0F1510] border border-white/[0.09] hover:border-white/[0.18] transition-colors duration-200 shrink-0"
            >
              <ShoppingCart className="size-5 text-[#9BA89D] group-hover:text-[#F0EDE8]" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 size-5 flex items-center justify-center rounded-full bg-emerald-500 text-white text-[10px] font-bold tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Product Grid */}
      <main className="px-6 max-w-7xl mx-auto pt-6 space-y-6">
        {/* Category Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {(['All', 'Seeds', 'Fertilizer', 'Pesticides', 'Machinery', 'Organic'] as const).map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCat(cat)}
              className={cn(
                "px-4 py-1.5 rounded-full text-sm font-medium transition-colors duration-200 whitespace-nowrap border",
                selectedCat === cat
                  ? "bg-emerald-500/[0.10] text-emerald-400 border-emerald-500/20"
                  : "bg-[#141B15] text-[#9BA89D] border-white/[0.09] hover:text-[#F0EDE8] hover:border-white/[0.14]"
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredProducts.map(product => (
            <div
              key={product.id}
              className="group flex flex-col bg-[#0F1510] border border-white/[0.06] rounded-2xl p-5 hover:border-white/[0.12] transition-colors duration-200"
            >
              <div className="relative w-full aspect-[4/3] bg-[#141B15] rounded-xl flex items-center justify-center text-5xl mb-4 border border-white/[0.06]">
                {product.emoji}
                {product.certified && (
                  <div className="absolute top-2 left-2 flex items-center gap-1 bg-emerald-500/[0.10] border border-emerald-500/20 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    <CheckCircle className="size-3" />
                    CERTIFIED
                  </div>
                )}
                <div className="absolute top-2 right-2 bg-white/[0.06] border border-white/[0.09] text-xs font-medium px-2 py-0.5 rounded-full text-[#9BA89D] backdrop-blur-md">
                  {product.category}
                </div>
              </div>
              
              <div className="flex-1 flex flex-col">
                <span className="inline-flex items-center w-fit gap-1 bg-white/[0.06] text-[#9BA89D] border border-white/[0.09] rounded-full px-2 py-0.5 text-[10px] font-medium mb-2">
                  Seller: {product.seller}
                </span>
                <h3 className="text-sm font-semibold text-[#F0EDE8] text-balance leading-tight line-clamp-2">
                  {product.name}
                </h3>
                
                <div className="mt-auto pt-4">
                  <div className="flex items-baseline gap-1 mb-4">
                    <span className="text-xl font-bold tabular-nums text-[#F0EDE8]">₹{product.price.toLocaleString()}</span>
                    <span className="text-xs text-[#9BA89D]">/{product.unit}</span>
                  </div>
                  
                  <div className="flex gap-2">
                    <button
                      onClick={() => addToCart(product)}
                      className="flex-1 flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors duration-200 active:scale-[0.97]"
                    >
                      <Plus className="size-4" />
                      Contact Seller
                    </button>
                    <button className="flex items-center justify-center gap-2 border border-white/[0.09] hover:border-white/[0.18] text-[#9BA89D] hover:text-[#F0EDE8] rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-200">
                      <Eye className="size-4" />
                      Details
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Cart Drawer */}
      <AnimatePresence>
        {showCartDrawer && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCartDrawer(false)}
              className="fixed inset-0 z-50 bg-[#0A0F0D]/60 backdrop-blur-xl"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ ease: 'easeOut', duration: 0.3 }}
              className="fixed top-0 right-0 z-50 h-[100dvh] w-full sm:w-80 bg-[#0F1510] border-l border-white/[0.09] shadow-2xl flex flex-col"
            >
              <div className="flex items-center justify-between p-6 border-b border-white/[0.06]">
                <h2 className="text-base font-semibold text-[#F0EDE8]">Cart ({cartCount} items)</h2>
                <button
                  aria-label="Close cart"
                  onClick={() => setShowCartDrawer(false)}
                  className="p-1 rounded-full bg-[#141B15] border border-white/[0.09] text-[#9BA89D] hover:text-[#F0EDE8] transition-colors duration-200"
                >
                  <X className="size-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-3">
                    <ShoppingCart className="size-10 text-[#5C6B5F]" />
                    <p className="text-sm text-[#9BA89D]">Your cart is empty.</p>
                  </div>
                ) : (
                  cart.map(item => (
                    <div key={item.product.id} className="flex gap-3 bg-[#141B15] p-3 rounded-xl border border-white/[0.06]">
                      <div className="size-12 bg-[#0F1510] rounded-lg border border-white/[0.06] flex items-center justify-center text-xl shrink-0">
                        {item.product.emoji}
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div className="flex justify-between items-start gap-2">
                          <h4 className="text-xs font-medium text-[#F0EDE8] truncate text-balance">{item.product.name}</h4>
                          <button
                            aria-label="Remove item"
                            onClick={() => removeFromCart(item.product.id)}
                            className="text-[#5C6B5F] hover:text-red-400 transition-colors duration-200"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                        <div className="flex items-baseline justify-between mt-1">
                          <div className="text-xs text-[#9BA89D] tabular-nums">Qty: {item.quantity}</div>
                          <div className="text-sm font-bold tabular-nums text-[#F0EDE8]">
                            ₹{(item.product.price * item.quantity).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {cart.length > 0 && (
                <div className="p-6 bg-[#0A0F0D] border-t border-white/[0.06] space-y-4">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between text-[#9BA89D]">
                      <span>Subtotal</span>
                      <span className="tabular-nums">₹{cartTotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-[#9BA89D]">
                      <span>Delivery</span>
                      <span className="tabular-nums">₹40</span>
                    </div>
                    <div className="flex justify-between text-[#F0EDE8] font-bold pt-2 border-t border-white/[0.06]">
                      <span>Total</span>
                      <span className="tabular-nums">₹{(cartTotal + 40).toLocaleString()}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      alert('Proceeding to checkout...');
                      setShowCartDrawer(false);
                    }}
                    className="w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors duration-200 active:scale-[0.97]"
                  >
                    Checkout
                  </button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
