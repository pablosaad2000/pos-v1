
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, Language, OrderItem } from '../../types';
import { translations } from '../../translations';
import { X, Plus, Minus, Check, MessageSquare, Info, Sparkles, Star } from 'lucide-react';

interface ProductModalProps {
  product: Product;
  lang: Language;
  onClose: () => void;
  onConfirm: (item: OrderItem) => void;
}

const ProductModal: React.FC<ProductModalProps> = ({ product, lang, onClose, onConfirm }) => {
  const [qty, setQty] = useState(1);
  const [selectedOpts, setSelectedOpts] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const t = translations[lang];

  const toggleOption = (optName: string) => {
    setSelectedOpts(prev => 
      prev.includes(optName) ? prev.filter(o => o !== optName) : [...prev, optName]
    );
  };

  const currentOptionsPrice = product.options?.filter(o => {
    const name = lang === 'ar' ? o.nameAr : o.nameEn;
    return selectedOpts.includes(name);
  }).reduce((s, o) => s + o.price, 0) || 0;

  const unitPrice = product.price + currentOptionsPrice;
  const totalPrice = unitPrice * qty;

  return (
    <div className="fixed inset-0 z-[500] flex items-end sm:items-center justify-center p-0 sm:p-10 bg-black/95 backdrop-blur-3xl">
      <motion.div 
        initial={{ y: '100%', opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: '100%', opacity: 0 }}
        transition={{ type: 'spring', damping: 30, stiffness: 200 }}
        className="theme-surface w-full max-w-md sm:max-w-xl rounded-t-[2.5rem] sm:rounded-[3rem] overflow-hidden shadow-luxury border-t sm:border theme-border flex flex-col h-[85vh] sm:h-auto sm:max-h-[90vh] relative"
      >
        {/* Header Image Section - Cinematic */}
        <div className="relative h-[30vh] sm:h-[40vh] shrink-0 overflow-hidden group bg-neutral-100 dark:bg-neutral-900">
          <motion.img 
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            src={product.image} 
            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" 
            alt={product.nameEn} 
            referrerPolicy="no-referrer" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent"></div>
          
          {/* Close Button */}
          <motion.button 
            whileHover={{ scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            onClick={onClose} 
            className="absolute top-4 sm:top-6 right-4 sm:right-6 w-10 h-10 sm:w-12 sm:h-12 glass-dark rounded-full text-white flex items-center justify-center hover:bg-white/20 transition-all border border-white/10 z-20 shadow-luxury"
          >
            <X className="w-5 h-5 sm:w-6 sm:h-6" />
          </motion.button>

          {/* Floating Badges */}
          <div className="absolute top-4 sm:top-6 left-4 sm:left-6 flex flex-col gap-2 sm:gap-3 z-20">
            <motion.div 
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="gold-gradient text-white px-3 sm:px-4 py-1 sm:py-1.5 rounded-full text-[10px] sm:text-[12px] font-black uppercase tracking-[0.05em] sm:tracking-[0.1em] shadow-gold-glow flex items-center gap-1.5"
            >
              <Sparkles className="w-3 h-3 sm:w-4 sm:h-4" /> {lang === 'ar' ? 'اختيار الشيف' : 'Chef Selection'}
            </motion.div>
            <motion.div 
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="glass-dark text-white/80 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full text-[10px] sm:text-[12px] font-black uppercase tracking-[0.05em] sm:tracking-[0.1em] border border-white/10 backdrop-blur-xl"
            >
              {product.stock} {lang === 'ar' ? 'متوفر' : 'Available'}
            </motion.div>
          </div>

          {/* Product Title Overlay */}
          <div className="absolute bottom-4 sm:bottom-10 left-6 sm:left-10 right-6 sm:right-10 text-white space-y-1 sm:space-y-2">
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="flex items-center gap-1 sm:gap-1.5 text-gold"
            >
              <Star className="w-3 h-3 sm:w-4 sm:h-4" fill="currentColor" />
              <Star className="w-3 h-3 sm:w-4 sm:h-4" fill="currentColor" />
              <Star className="w-3 h-3 sm:w-4 sm:h-4" fill="currentColor" />
              <Star className="w-3 h-3 sm:w-4 sm:h-4" fill="currentColor" />
              <Star className="w-3 h-3 sm:w-4 sm:h-4" fill="currentColor" />
              <span className="text-[10px] sm:text-[12px] font-black ml-2 tracking-widest uppercase">5.0 Rating</span>
            </motion.div>
            <motion.h2 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="magazine-title text-white text-glow text-2xl sm:text-4xl"
            >
              {lang === 'ar' ? product.nameAr : product.nameEn}
            </motion.h2>
          </div>
        </div>
        
        {/* Scrollable Content */}
        <div className="p-6 sm:p-10 space-y-8 sm:space-y-12 overflow-y-auto no-scrollbar flex-1 theme-bg">
          {/* Description */}
          <section className="space-y-3 sm:space-y-4">
            <div className="flex items-center gap-3 sm:gap-4">
              <span className="text-primary font-black uppercase tracking-[0.15em] sm:tracking-[0.3em] text-[10px] sm:text-[12px]">The Delicacy</span>
              <div className="h-px flex-1 bg-neutral-200 dark:bg-neutral-800"></div>
            </div>
            <p className="theme-text font-light leading-relaxed text-sm sm:text-lg tracking-tighter max-w-2xl opacity-80">
              {lang === 'ar' ? product.descriptionAr : product.descriptionEn}
            </p>
          </section>

          {/* Options */}
          {product.options && product.options.length > 0 && (
            <section className="space-y-4 sm:space-y-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 sm:gap-4">
                  <span className="text-primary font-black uppercase tracking-[0.15em] sm:tracking-[0.3em] text-[10px] sm:text-[12px]">{t.options}</span>
                  <div className="h-px w-12 sm:w-24 bg-neutral-200 dark:bg-neutral-800"></div>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6">
                {product.options.map((opt, idx) => {
                  const name = lang === 'ar' ? opt.nameAr : opt.nameEn;
                  const isSelected = selectedOpts.includes(name);
                  return (
                    <motion.button 
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: idx * 0.1 }}
                      key={opt.id}
                      onClick={() => toggleOption(name)}
                      className={`flex items-center justify-between p-4 sm:p-6 rounded-2xl sm:rounded-[2rem] border-2 transition-all duration-700 group relative overflow-hidden ${
                        isSelected 
                          ? 'border-primary bg-primary/5 shadow-luxury' 
                          : 'theme-surface border-transparent hover:border-primary/20 shadow-sm'
                      }`}
                    >
                      <div className="flex items-center gap-3 sm:gap-4 relative z-10">
                        <div className={`w-5 h-5 sm:w-7 sm:h-7 rounded-full border-2 flex items-center justify-center transition-all duration-700 ${
                          isSelected ? 'bg-primary border-primary text-white scale-110 shadow-glow' : 'theme-border group-hover:border-primary/40'
                        }`}>
                          {isSelected && <Check className="w-3 h-3 sm:w-4 sm:h-4" strokeWidth={3} />}
                        </div>
                        <span className={`font-black uppercase text-[10px] sm:text-[13px] tracking-[0.05em] sm:tracking-[0.1em] transition-colors ${isSelected ? 'text-primary' : 'theme-text'}`}>
                          {name}
                        </span>
                      </div>
                      <div className="flex items-baseline gap-0.5 relative z-10">
                        <span className="font-black text-sm sm:text-xl theme-text tracking-tighter">+{opt.price.toLocaleString()}</span>
                        <span className="text-[10px] sm:text-[12px] font-bold theme-text-muted uppercase tracking-widest">{t.currency}</span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Notes */}
          <section className="space-y-4 sm:space-y-6">
            <div className="flex items-center gap-3 sm:gap-4">
              <span className="text-primary font-black uppercase tracking-[0.15em] sm:tracking-[0.3em] text-[10px] sm:text-[12px]">{t.notes}</span>
              <div className="h-px flex-1 bg-neutral-200 dark:bg-neutral-800"></div>
            </div>
            <div className="relative group">
              <textarea 
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-transparent border-b-2 border-neutral-200 dark:border-neutral-800 p-2 sm:p-6 text-sm sm:text-xl font-light tracking-tight focus:border-primary transition-all outline-none no-scrollbar theme-text placeholder:text-neutral-300"
                placeholder={lang === 'ar' ? 'أضف ملاحظاتك الخاصة هنا...' : 'Any special culinary requests?'}
                rows={1}
              />
            </div>
          </section>
        </div>

        {/* Footer Actions - Luxury Glass */}
        <div className="p-4 sm:p-8 glass border-t theme-border flex flex-col sm:flex-row items-center gap-4 sm:gap-6 shrink-0 z-50">
          <div className="flex items-center bg-neutral-100 dark:bg-slate-900 rounded-full p-1 sm:p-2 shadow-inner w-full sm:w-auto border theme-border justify-between sm:justify-start">
            <motion.button 
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setQty(q => Math.max(1, q - 1))} 
              className="w-8 h-8 sm:w-12 sm:h-12 flex items-center justify-center font-black theme-text-muted hover:theme-text transition-colors"
            >
              <Minus className="w-4 h-4 sm:w-6 h-6" />
            </motion.button>
            <div className="w-8 sm:w-12 text-center">
              <AnimatePresence mode="wait">
                <motion.span 
                  key={qty}
                  initial={{ y: 20, opacity: 0, scale: 0.5 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={{ y: -20, opacity: 0, scale: 0.5 }}
                  className="font-black theme-text text-sm sm:text-2xl block tracking-tighter"
                >
                  {qty}
                </motion.span>
              </AnimatePresence>
            </div>
            <motion.button 
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setQty(q => q + 1)} 
              className="w-8 h-8 sm:w-12 sm:h-12 flex items-center justify-center font-black theme-text-muted hover:theme-text transition-colors"
            >
              <Plus className="w-4 h-4 sm:w-6 h-6" />
            </motion.button>
          </div>

          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onConfirm({
              productId: product.id,
              name: lang === 'ar' ? product.nameAr : product.nameEn,
              quantity: qty,
              price: unitPrice,
              notes,
              selectedOptions: selectedOpts
            })}
            className="flex-1 bg-primary text-white py-4 sm:py-6 rounded-full font-black text-xs sm:text-lg shadow-glow hover:opacity-95 transition-all flex justify-between items-center px-6 sm:px-10 tracking-tight w-full group relative overflow-hidden"
          >
            <div className="flex flex-col items-start">
              <span className="uppercase text-[8px] sm:text-[10px] tracking-[0.15em] sm:tracking-[0.3em] opacity-70 mb-0">{t.addToCart}</span>
              <span className="font-black tracking-tighter uppercase text-[10px] sm:text-base">Confirm Selection</span>
            </div>
            <div className="flex items-baseline gap-1 sm:gap-2">
              <span className="text-lg sm:text-3xl font-black group-hover:scale-110 transition-transform duration-700 tracking-tighter">
                {totalPrice.toLocaleString()}
              </span>
              <span className="text-[10px] sm:text-[14px] font-black uppercase opacity-60 tracking-widest">{t.currency}</span>
            </div>
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
};

export default ProductModal;
