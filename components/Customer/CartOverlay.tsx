
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { OrderItem, Language, PromoCode, RestaurantSettings } from '../../types';
import { translations } from '../../translations';
import { X, Plus, Minus, ShoppingBag, Tag, ChevronRight, Trash2, ArrowRight } from 'lucide-react';

interface CartOverlayProps {
  items: OrderItem[];
  lang: Language;
  restaurantSettings: RestaurantSettings;
  appliedPromo?: PromoCode;
  promoError?: string | null;
  onApplyPromo: (code: string) => void;
  onUpdateQty: (id: string, delta: number) => void;
  onClose: () => void;
  onSubmit: () => void;
}

const CartOverlay: React.FC<CartOverlayProps> = ({ items, lang, restaurantSettings, appliedPromo, promoError, onApplyPromo, onUpdateQty, onClose, onSubmit }) => {
  const [promoInput, setPromoInput] = useState('');
  const t = translations[lang];
  
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = (subtotal * restaurantSettings.taxPercentage) / 100;
  const service = (subtotal * restaurantSettings.serviceChargePercentage) / 100;
  const discount = appliedPromo ? (subtotal * appliedPromo.discountPercentage) / 100 : 0;
  const total = subtotal + tax + service - discount;

  return (
    <div className="fixed inset-0 z-[600] flex justify-end overflow-hidden">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/95 backdrop-blur-3xl"
      />
      
      <motion.div 
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 35, stiffness: 250 }}
        className="theme-bg w-full max-w-[320px] sm:max-w-md relative z-10 h-full flex flex-col shadow-luxury border-l theme-border"
      >
        {/* Cinematic Header */}
        <div className="p-6 sm:p-10 border-b theme-border space-y-6 sm:space-y-10">
          <div className="flex justify-between items-start">
            <motion.button 
              whileHover={{ scale: 1.1, rotate: -90 }}
              whileTap={{ scale: 0.9 }}
              onClick={onClose} 
              className="w-10 h-10 sm:w-14 sm:h-14 rounded-full glass theme-text flex items-center justify-center border theme-border shadow-luxury"
            >
              <X className="w-5 h-5 sm:w-7 sm:h-7" />
            </motion.button>
            <div className="flex items-center gap-3 sm:gap-6">
              <span className="text-primary font-black uppercase tracking-[0.15em] sm:tracking-[0.4em] text-[10px] sm:text-[14px]">Your Selection</span>
              <div className="h-px w-8 sm:w-24 bg-neutral-200 dark:bg-neutral-800"></div>
            </div>
          </div>

          <div className="flex items-end justify-between">
            <div className="space-y-1 sm:space-y-4">
              <h2 className="magazine-title theme-text text-glow text-xl sm:text-4xl">{t.viewCart}</h2>
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="w-1.5 h-1.5 sm:w-2.5 h-2.5 rounded-full bg-primary shadow-glow animate-pulse"></div>
                <p className="text-[10px] sm:text-[14px] font-black theme-text-muted uppercase tracking-[0.1em] sm:tracking-[0.3em]">
                  {items.length} {lang === 'ar' ? 'أصناف مختارة' : 'Exquisite items'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Cart Items List - Elegant & Fluid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-6 sm:space-y-10 no-scrollbar">
          <AnimatePresence mode="popLayout">
            {items.map((item, idx) => (
              <motion.div 
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: idx * 0.05 }}
                key={item.productId} 
                className="group relative"
              >
                <div className="flex items-start justify-between gap-4 sm:gap-8">
                  <div className="flex-1 space-y-1 sm:space-y-3">
                    <h4 className="text-xs sm:text-lg font-black theme-text group-hover:text-primary transition-colors uppercase tracking-tighter leading-tight">
                      {item.name}
                    </h4>
                    
                    {item.selectedOptions && item.selectedOptions.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 sm:gap-2.5">
                        {item.selectedOptions.map(opt => (
                          <span key={opt} className="text-[8px] sm:text-[12px] font-black theme-text-muted uppercase tracking-[0.05em] sm:tracking-[0.1em] bg-neutral-100 dark:bg-slate-900 px-2 sm:px-4 py-1 rounded-full border theme-border">
                            {opt}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="flex items-baseline gap-1 sm:gap-2">
                      <span className="text-xs sm:text-lg font-black text-primary tracking-tighter">{item.price.toLocaleString()}</span>
                      <span className="text-[8px] sm:text-[11px] font-bold theme-text-muted uppercase tracking-widest">{t.currency}</span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2 sm:gap-3">
                    <div className="flex items-center bg-neutral-50 dark:bg-slate-900 rounded-full p-1 sm:p-2 border theme-border shadow-inner">
                      <motion.button 
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => onUpdateQty(item.productId, -1)} 
                        className="w-6 h-6 sm:w-10 sm:h-10 flex items-center justify-center theme-text-muted hover:text-error transition-colors"
                      >
                        {item.quantity === 1 ? <Trash2 className="w-3 h-3 sm:w-5 sm:h-5 text-error" /> : <Minus className="w-3 h-3 sm:w-5 sm:h-5" />}
                      </motion.button>
                      <span className="w-4 sm:w-8 text-center font-black theme-text text-xs sm:text-xl tracking-tighter">{item.quantity}</span>
                      <motion.button 
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => onUpdateQty(item.productId, 1)} 
                        className="w-6 h-6 sm:w-10 sm:h-10 flex items-center justify-center theme-text-muted hover:text-primary transition-colors"
                      >
                        <Plus className="w-3 h-3 sm:w-5 sm:h-5" />
                      </motion.button>
                    </div>
                    <div className="flex items-baseline gap-1 sm:gap-2">
                      <span className="font-black theme-text text-sm sm:text-2xl tracking-tighter">{(item.price * item.quantity).toLocaleString()}</span>
                      <span className="text-[8px] sm:text-[11px] font-bold theme-text-muted uppercase tracking-widest">{t.currency}</span>
                    </div>
                  </div>
                </div>
                <div className="h-px w-full bg-neutral-200 dark:bg-neutral-800 mt-4 sm:mt-8"></div>
              </motion.div>
            ))}
          </AnimatePresence>

          {items.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center space-y-8 sm:space-y-16 opacity-20">
              <ShoppingBag className="w-24 h-24 sm:w-[160px] sm:h-[160px]" strokeWidth={1} />
              <p className="text-lg sm:text-3xl font-black uppercase tracking-[0.3em] sm:tracking-[0.5em]">Your cart is empty</p>
            </div>
          )}
        </div>

        {/* Summary Section - Luxury Card */}
        <div className="p-6 sm:p-10 glass border-t theme-border space-y-6 sm:space-y-10">
          {/* Promo Code - Premium Input */}
          <div className="space-y-3 sm:space-y-5">
            <div className="flex gap-3 sm:gap-5">
              <div className="flex-1 relative group">
                <input 
                  type="text" 
                  placeholder={lang === 'ar' ? 'كود الخصم الحصري' : 'Exclusive Promo Code'} 
                  value={promoInput} 
                  onChange={e => setPromoInput(e.target.value.toUpperCase())}
                  className="w-full bg-transparent border-b-2 theme-border p-2 sm:p-4 font-black theme-text outline-none uppercase text-[10px] sm:text-[14px] tracking-[0.05em] sm:tracking-[0.15em] focus:border-primary transition-all placeholder:text-neutral-300" 
                />
              </div>
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onApplyPromo(promoInput)}
                className="bg-primary text-white px-5 sm:px-10 rounded-full font-black text-[10px] sm:text-[14px] uppercase tracking-[0.05em] sm:tracking-[0.2em] shadow-glow transition-all"
              >
                {lang === 'ar' ? 'تفعيل' : 'Apply'}
              </motion.button>
            </div>
            {promoError && (
              <motion.p 
                initial={{ opacity: 0, y: -5 }} 
                animate={{ opacity: 1, y: 0 }} 
                className="text-error text-[10px] sm:text-[14px] font-black uppercase tracking-widest"
              >
                {promoError}
              </motion.p>
            )}
          </div>
          
          {/* Totals - High Contrast */}
          <div className="space-y-3 sm:space-y-6">
            <div className="flex justify-between items-center">
              <span className="theme-text-muted font-black uppercase text-[10px] sm:text-[14px] tracking-[0.05em] sm:tracking-[0.2em]">{lang === 'ar' ? 'المجموع الفرعي' : 'Subtotal'}</span>
              <div className="flex items-baseline gap-1 sm:gap-2">
                <span className="theme-text font-black text-sm sm:text-3xl tracking-tighter">{subtotal.toLocaleString()}</span>
                <span className="text-[10px] sm:text-[16px] font-bold theme-text-muted uppercase tracking-widest">{t.currency}</span>
              </div>
            </div>
            
            {discount > 0 && (
              <div className="flex justify-between items-center text-success">
                <span className="font-black uppercase text-[10px] sm:text-[14px] tracking-[0.05em] sm:tracking-[0.2em]">{lang === 'ar' ? 'الخصم الذهبي' : 'Royal Discount'}</span>
                <div className="flex items-baseline gap-1 sm:gap-2">
                  <span className="font-black text-sm sm:text-3xl tracking-tighter">-{discount.toLocaleString()}</span>
                  <span className="text-[10px] sm:text-[16px] font-bold uppercase tracking-widest">{t.currency}</span>
                </div>
              </div>
            )}

            <div className="flex justify-between items-end pt-4 sm:pt-8 border-t theme-border">
               <div className="space-y-1 sm:space-y-2">
                 <span className="theme-text-muted font-black uppercase text-[10px] sm:text-[16px] tracking-[0.1em] sm:tracking-[0.3em]">{t.total}</span>
                 <p className="text-[8px] sm:text-[11px] font-bold theme-text-muted uppercase tracking-widest opacity-40">Inclusive of all taxes & service</p>
               </div>
               <div className="text-right flex items-baseline gap-1 sm:gap-3">
                  <span className="text-2xl sm:text-5xl font-black theme-text tracking-tighter leading-none text-glow">{total.toLocaleString()}</span>
                  <span className="text-[10px] sm:text-[18px] font-black theme-text-muted uppercase tracking-widest">{t.currency}</span>
               </div>
            </div>
          </div>

          {/* Checkout Button - The Grand Finale */}
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onSubmit}
            disabled={items.length === 0}
            className="w-full bg-primary text-white py-4 sm:py-8 rounded-full font-black text-xs sm:text-2xl shadow-glow uppercase tracking-tighter flex items-center justify-center gap-3 sm:gap-6 hover:opacity-95 transition-all group disabled:opacity-50 disabled:grayscale"
          >
            {t.confirmOrder} 
            <ArrowRight className={`${lang === 'ar' ? 'rotate-180' : ''} w-4 sm:w-8 h-4 sm:h-8 group-hover:translate-x-1 sm:group-hover:translate-x-3 transition-transform duration-700`} />
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
};

export default CartOverlay;
