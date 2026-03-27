
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'motion/react';
import { Category, Product, OrderItem, Language, Order, RestaurantSettings, PromoCode } from '../../types';
import { translations } from '../../translations';
import CartOverlay from './CartOverlay';
import ProductModal from './ProductModal';
import { 
  Search, 
  Star, 
  Clock, 
  Plus, 
  ShoppingBag, 
  ArrowRight, 
  Bell, 
  Info,
  Flame,
  Sparkles,
  ChevronRight,
  Menu as MenuIcon,
  X,
  Check
} from 'lucide-react';

interface CustomerMenuProps {
  table: string | null;
  categories: Category[];
  products: Product[];
  lang: Language;
  restaurantSettings: RestaurantSettings;
  promoCodes: PromoCode[];
  orders: Order[];
  waitTime: number;
  onPlaceOrder: (table: string, items: OrderItem[], promo?: PromoCode, customId?: string) => void;
  onRequestService: (type: 'WAITER' | 'BILL') => void;
  onSetTable: (num: string) => void;
}

const CustomerMenu: React.FC<CustomerMenuProps> = ({ 
  table, 
  categories, 
  products, 
  lang, 
  restaurantSettings, 
  promoCodes, 
  orders, 
  waitTime, 
  onPlaceOrder, 
  onRequestService, 
  onSetTable 
}) => {
  const [activeCat, setActiveCat] = useState('all');
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [showTableInput, setShowTableInput] = useState(!table);
  const [tempTable, setTempTable] = useState(table || '');

  useEffect(() => {
    if (table) {
      setShowTableInput(false);
      setTempTable(table);
    } else {
      setShowTableInput(true);
    }
  }, [table]);
  const [appliedPromo, setAppliedPromo] = useState<PromoCode | undefined>();
  const [promoError, setPromoError] = useState<string | null>(null);
  const [activeRequests, setActiveRequests] = useState<Record<string, boolean>>({});
  const scrollRef = useRef<HTMLDivElement>(null);
  const categoryScrollRef = useRef<HTMLDivElement>(null);
  const orderStatusRef = useRef<HTMLDivElement>(null);
  
  const t = translations[lang];
  const { scrollY } = useScroll();
  
  const heroOpacity = useTransform(scrollY, [0, 500], [1, 0]);
  const heroScale = useTransform(scrollY, [0, 500], [1, 1.1]);

  const filteredProducts = useMemo(() => 
    products.filter(p => 
      (activeCat === 'all' || p.categoryId === activeCat) && 
      (search === '' || (lang === 'ar' ? p.nameAr : p.nameEn).toLowerCase().includes(search.toLowerCase()))
    ),
    [activeCat, products, search, lang]
  );

  const featuredItems = useMemo(() => products.slice(0, 4), [products]);

  const handleApplyPromo = (code: string) => {
    setPromoError(null);
    if (!code) return;

    const promo = promoCodes.find(p => p.code === code.toUpperCase() && p.isActive);
    if (promo) {
      // Check expiry
      if (promo.expiryDate && new Date(promo.expiryDate) < new Date()) {
        setPromoError(lang === 'ar' ? 'انتهت صلاحية الكود' : 'Promo code expired');
        return;
      }
      // Check min order value
      if (promo.minOrderValue && cartTotal < promo.minOrderValue) {
        setPromoError(lang === 'ar' ? `الحد الأدنى للطلب ${promo.minOrderValue}` : `Min order value ${promo.minOrderValue}`);
        return;
      }
      setAppliedPromo(promo);
    } else {
      setPromoError(lang === 'ar' ? 'كود غير صالح' : 'Invalid code');
      setTimeout(() => setPromoError(null), 3000);
    }
  };

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = scrollRef.current.clientWidth * 0.8;
      
      // We use a simpler approach that works better across browsers and RTL
      const sign = direction === 'left' ? -1 : 1;
      scrollRef.current.scrollBy({
        left: sign * scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const scrollCategories = (direction: 'left' | 'right') => {
    if (categoryScrollRef.current) {
      const scrollAmount = categoryScrollRef.current.clientWidth * 0.6;
      const sign = direction === 'left' ? -1 : 1;
      categoryScrollRef.current.scrollBy({
        left: sign * scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const handleRequestService = (type: 'WAITER' | 'BILL') => {
    if (activeRequests[type]) return;
    
    onRequestService(type);
    setActiveRequests(prev => ({ ...prev, [type]: true }));
    
    // Reset after 30 seconds to allow new requests if needed
    setTimeout(() => {
      setActiveRequests(prev => ({ ...prev, [type]: false }));
    }, 30000);
  };

  const cartTotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);

  return (
    <div className="min-h-screen theme-bg selection:bg-primary/20 overflow-x-hidden">
      
      {/* --- MAGAZINE HERO SECTION --- */}
      <section className="relative h-[60vh] sm:h-[70vh] w-full flex items-center overflow-hidden">
        <motion.div style={{ scale: heroScale, opacity: heroOpacity }} className="absolute inset-0">
          <img 
            src={restaurantSettings.backgroundImage || "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&q=80&w=2000"} 
            className="w-full h-full object-cover"
            alt="Hero"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-black/50"></div>
        </motion.div>

        <div className="relative z-10 w-full px-6 sm:px-12 md:px-24 flex flex-col items-center justify-center text-center gap-10">
          <div className="space-y-6 sm:space-y-10">
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            >
              <h1 
                className="magazine-title text-white text-4xl sm:text-6xl md:text-8xl"
              >
                {lang === 'ar' ? restaurantSettings.nameAr : restaurantSettings.nameEn}
              </h1>
              <p 
                className="text-white/40 text-sm sm:text-2xl font-light tracking-[0.3em] sm:tracking-[0.5em] uppercase mt-4"
              >
                {lang === 'ar' ? 'MENU' : 'Menu'}
              </p>
            </motion.div>

            {orders.length > 0 && (
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                onClick={() => orderStatusRef.current?.scrollIntoView({ behavior: 'smooth' })}
                className="mt-8 sm:mt-12 bg-white/10 backdrop-blur-md border border-white/20 text-white px-6 sm:px-10 py-3 sm:py-4 rounded-full font-black text-xs sm:text-sm uppercase tracking-[0.2em] sm:tracking-[0.3em] hover:bg-white hover:text-black transition-all flex items-center gap-3 sm:gap-4 mx-auto"
              >
                <Clock size={18} />
                {t.orderStatus}
              </motion.button>
            )}
          </div>
        </div>

        {/* Floating Header (Minimal) */}
        <div className="absolute top-0 left-0 right-0 p-4 sm:p-10 flex justify-between items-center z-50">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-full bg-white/10 backdrop-blur-xl flex items-center justify-center border border-white/20">
              <MenuIcon className="text-white w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            {table && (
              <div className="glass-dark px-4 sm:px-6 py-2 sm:py-3 rounded-full border border-white/10">
                <span className="text-[10px] sm:text-[14px] font-black text-white uppercase tracking-widest">Table {table}</span>
              </div>
            )}
            <motion.button 
              whileHover={!activeRequests['WAITER'] ? { scale: 1.15, rotate: -10 } : {}}
              whileTap={!activeRequests['WAITER'] ? { scale: 0.85, rotate: 15 } : {}}
              animate={{ 
                boxShadow: activeRequests['WAITER'] 
                  ? "0 0 0px rgba(var(--primary-rgb), 0)"
                  : ["0 0 0px rgba(var(--primary-rgb), 0)", "0 0 20px rgba(var(--primary-rgb), 0.4)", "0 0 0px rgba(var(--primary-rgb), 0)"] 
              }}
              transition={{ 
                boxShadow: { duration: 2, repeat: Infinity, ease: "easeInOut" }
              }}
              onClick={() => handleRequestService('WAITER')}
              disabled={activeRequests['WAITER']}
              className={`w-10 h-10 sm:w-14 sm:h-14 rounded-full flex items-center justify-center shadow-glow relative overflow-hidden group transition-all ${
                activeRequests['WAITER'] ? 'bg-neutral-400 cursor-not-allowed' : 'bg-primary'
              }`}
            >
              {/* Animated Background Pulse */}
              {!activeRequests['WAITER'] && (
                <motion.div 
                  className="absolute inset-0 bg-white/20 rounded-full"
                  animate={{ scale: [1, 1.5, 1], opacity: [0.3, 0, 0.3] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                />
              )}
              
              <motion.div
                animate={activeRequests['WAITER'] ? {} : { rotate: [0, -15, 15, -15, 15, 0] }}
                transition={{ duration: 0.6, repeat: Infinity, repeatDelay: 4 }}
                className="relative z-10"
              >
                {activeRequests['WAITER'] ? <Check className="w-5 h-5 sm:w-6 sm:h-6 text-white" /> : <Bell className="w-5 h-5 sm:w-6 sm:h-6" />}
              </motion.div>

              {/* Success Message Tooltip */}
              <AnimatePresence>
                {activeRequests['WAITER'] && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="absolute -bottom-12 left-1/2 -translate-x-1/2 whitespace-nowrap bg-black/80 text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-widest"
                  >
                    {lang === 'ar' ? 'تم النداء' : 'Called'}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
      </section>

      {/* --- ORDER STATUS SECTION --- */}
      {orders.length > 0 && (
        <section ref={orderStatusRef} className="px-4 sm:px-12 py-8 sm:py-16">
          <div className="flex items-center justify-between mb-8 sm:mb-12">
            <div className="space-y-1 sm:space-y-2">
              <h2 className="magazine-title theme-text text-2xl sm:text-4xl">{t.yourOrders}</h2>
              <p className="theme-text-muted text-[8px] sm:text-[10px] font-black uppercase tracking-[0.2em] sm:tracking-[0.4em]">Real-time tracking</p>
            </div>
          </div>

          <div className="flex gap-4 sm:gap-8 overflow-x-auto no-scrollbar pb-4">
            {orders.map((order) => (
              <motion.div 
                key={order.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="min-w-[280px] sm:min-w-[350px] theme-surface p-6 sm:p-8 rounded-[2rem] sm:rounded-[3rem] border theme-border shadow-soft flex flex-col gap-6"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] sm:text-[12px] font-black theme-text-muted uppercase tracking-widest">Order ID</span>
                    <h4 className="text-base sm:text-lg font-black theme-text tracking-tighter">#{order.id}</h4>
                  </div>
                  <div className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-[10px] sm:text-[12px] font-black uppercase tracking-widest ${
                    order.status === 'READY' ? 'bg-green-500 text-white shadow-glow' : 
                    order.status === 'CANCELLED' ? 'bg-red-500 text-white' :
                    'bg-primary/10 text-primary'
                  }`}>
                    {t[order.status.toLowerCase() as keyof typeof t] || order.status}
                  </div>
                </div>

                <div className="space-y-3">
                  {order.items.slice(0, 2).map((item, i) => (
                    <div key={i} className="flex justify-between items-center text-xs sm:text-sm">
                      <span className="theme-text font-bold">{item.quantity}x {item.name}</span>
                      <span className="theme-text-muted">{(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                  {order.items.length > 2 && (
                    <p className="text-[10px] sm:text-[12px] theme-text-muted font-bold italic">
                      + {order.items.length - 2} {lang === 'ar' ? 'أصناف أخرى' : 'more items'}
                    </p>
                  )}
                </div>

                <div className="mt-auto pt-6 border-t theme-border flex justify-between items-end">
                  <div className="flex flex-col">
                    <span className="text-[10px] sm:text-[12px] font-black theme-text-muted uppercase tracking-widest">{t.total}</span>
                    <span className="text-xl sm:text-2xl font-black theme-text tracking-tighter">{order.total.toFixed(2)} {t.currency}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock size={16} className="theme-text-muted" />
                    <span className="text-[10px] sm:text-[12px] font-black theme-text-muted uppercase tracking-widest">
                      {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* --- CATEGORY NAVIGATION - STICKY & MINIMAL --- */}
      <div className="sticky top-0 z-[100] theme-bg/80 backdrop-blur-xl border-b theme-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-12 py-4 sm:py-8">
          <div className="flex items-center justify-between gap-4 sm:gap-12">
            <div className="relative flex-1 group">
              <Search className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 theme-text-muted w-4 h-4 sm:w-6 sm:h-6 group-focus-within:text-primary transition-colors" />
              <input 
                type="text" 
                placeholder={t.search} 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-neutral-100 dark:bg-neutral-900 border-none rounded-full py-3 sm:py-6 pl-12 sm:pl-20 pr-6 sm:pr-10 text-xs sm:text-xl font-medium theme-text outline-none focus:ring-2 ring-primary/20 transition-all placeholder:theme-text-muted/40"
              />
            </div>
            
            <div className="hidden md:flex gap-2 sm:gap-4">
              <button onClick={() => scrollCategories('left')} className="w-10 h-10 sm:w-14 sm:h-14 rounded-full border theme-border flex items-center justify-center theme-text hover:bg-primary hover:text-white transition-all">
                <ChevronRight className={`w-4 h-4 sm:w-6 sm:h-6 ${lang === 'ar' ? '' : 'rotate-180'}`} />
              </button>
              <button onClick={() => scrollCategories('right')} className="w-10 h-10 sm:w-14 sm:h-14 rounded-full border theme-border flex items-center justify-center theme-text hover:bg-primary hover:text-white transition-all">
                <ChevronRight className={`w-4 h-4 sm:w-6 sm:h-6 ${lang === 'ar' ? 'rotate-180' : ''}`} />
              </button>
            </div>
          </div>

          <div 
            ref={categoryScrollRef}
            className="flex gap-3 sm:gap-8 overflow-x-auto no-scrollbar mt-6 sm:mt-10 pb-2"
          >
            <button 
              onClick={() => setActiveCat('all')}
              className={`px-6 sm:px-12 py-3 sm:py-6 rounded-full font-black uppercase text-[10px] sm:text-sm tracking-[0.2em] sm:tracking-[0.3em] transition-all whitespace-nowrap border-2 ${
                activeCat === 'all' 
                  ? 'bg-primary border-primary text-white shadow-glow' 
                  : 'theme-surface border-transparent theme-text hover:border-primary/20'
              }`}
            >
              {t.all}
            </button>
            {categories.map((cat) => (
              <button 
                key={cat.id}
                onClick={() => setActiveCat(cat.id)}
                className={`px-6 sm:px-12 py-3 sm:py-6 rounded-full font-black uppercase text-[10px] sm:text-sm tracking-[0.2em] sm:tracking-[0.3em] transition-all whitespace-nowrap border-2 ${
                  activeCat === cat.id 
                    ? 'bg-primary border-primary text-white shadow-glow' 
                    : 'theme-surface border-transparent theme-text hover:border-primary/20'
                }`}
              >
                {lang === 'ar' ? cat.nameAr : cat.nameEn}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* --- FEATURED ITEMS - CINEMATIC CAROUSEL --- */}
      <div className="relative z-20 -mt-20 sm:-mt-32 px-4 sm:px-12 md:px-24">
        <div className="flex items-center justify-between mb-6 sm:mb-12">
          <div className="space-y-1 sm:space-y-3">
            <h2 className="magazine-title theme-text text-2xl sm:text-5xl">{lang === 'ar' ? 'المختارات' : 'Signature'}</h2>
            <p className="theme-text-muted text-[8px] sm:text-xs font-black uppercase tracking-[0.2em] sm:tracking-[0.4em]">Hand-picked culinary masterpieces</p>
          </div>
          <div className="flex gap-2 sm:gap-6">
            <button onClick={() => scroll('left')} className="w-10 h-10 sm:w-16 sm:h-16 rounded-full glass theme-text flex items-center justify-center hover:bg-primary hover:text-white transition-all shadow-luxury border theme-border">
              <ChevronRight className={`w-4 h-4 sm:w-8 sm:h-8 ${lang === 'ar' ? '' : 'rotate-180'}`} />
            </button>
            <button onClick={() => scroll('right')} className="w-10 h-10 sm:w-16 sm:h-16 rounded-full glass theme-text flex items-center justify-center hover:bg-primary hover:text-white transition-all shadow-luxury border theme-border">
              <ChevronRight className={`w-4 h-4 sm:w-8 sm:h-8 ${lang === 'ar' ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>

        <div 
          ref={scrollRef}
          className="flex gap-4 sm:gap-12 overflow-x-auto pb-12 sm:pb-20 no-scrollbar px-4 sm:px-0 snap-x snap-mandatory"
        >
          {featuredItems.map((product) => (
            <motion.div 
              key={product.id}
              whileHover={{ y: -10 }}
              className="min-w-[85vw] sm:min-w-[600px] group cursor-pointer snap-center"
              onClick={() => setSelectedProduct(product)}
            >
              <div className="relative aspect-[16/10] sm:aspect-[21/9] rounded-[2.5rem] sm:rounded-[4rem] overflow-hidden shadow-luxury border theme-border bg-neutral-100 dark:bg-neutral-900">
                <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/40 to-transparent z-10" />
                <img 
                  src={product.image} 
                  className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" 
                  alt={product.nameEn}
                  referrerPolicy="no-referrer"
                />
                
                <div className="absolute inset-0 z-20 p-6 sm:p-16 flex flex-col justify-center max-w-[80%] sm:max-w-[60%]">
                  <div className="space-y-2 sm:space-y-6">
                    <motion.span 
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      className="bg-primary text-white text-[8px] sm:text-[14px] font-black uppercase px-3 sm:px-8 py-1 sm:py-3 rounded-full tracking-[0.1em] sm:tracking-[0.3em] shadow-glow inline-block"
                    >
                      {lang === 'ar' ? 'مميز' : 'Signature Dish'}
                    </motion.span>
                    <h3 className="text-lg sm:text-5xl font-black text-white uppercase tracking-tighter leading-none line-clamp-1 text-glow">
                      {lang === 'ar' ? product.nameAr : product.nameEn}
                    </h3>
                    <p className="text-white/60 text-[10px] sm:text-xl leading-relaxed line-clamp-2 font-light tracking-tight">
                      {lang === 'ar' ? product.descriptionAr : product.descriptionEn}
                    </p>
                  </div>
                  
                  <div className="mt-6 sm:mt-12 flex items-center gap-4 sm:gap-10">
                    <div className="flex flex-col">
                      <span className="text-primary text-xl sm:text-5xl font-black tracking-tighter text-glow">{product.price.toFixed(2)}</span>
                      <span className="text-white/40 text-[8px] sm:text-[14px] font-black uppercase tracking-widest">{t.currency}</span>
                    </div>
                    <div className="h-8 sm:h-16 w-px bg-white/10"></div>
                    <div className="flex items-center gap-2 sm:gap-4 text-white/60">
                      <Clock size={20} className="sm:w-8 sm:h-8" />
                      <span className="text-[10px] sm:text-xl font-black uppercase tracking-widest">15-20 MIN</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* --- CATEGORY SECTIONS --- */}
      <div className="px-6 sm:px-12 md:px-24 space-y-16 sm:space-y-24 pb-64">
        {categories.filter(c => activeCat === 'all' || c.id === activeCat).map((category) => {
          const categoryProducts = products.filter(p => p.categoryId === category.id);
          if (categoryProducts.length === 0) return null;

          return (
            <section key={category.id} className="space-y-8 sm:space-y-12">
              <div className="flex items-center gap-4 sm:gap-10">
                <h2 className="text-4xl sm:text-7xl font-black theme-text tracking-tighter uppercase opacity-10 whitespace-nowrap">
                  {lang === 'ar' ? category.nameAr : category.nameEn}
                </h2>
                <div className="h-px flex-1 theme-border bg-border"></div>
                <span className="text-primary font-black uppercase tracking-[0.3em] sm:tracking-[0.5em] text-[12px] sm:text-[16px] whitespace-nowrap">
                  {categoryProducts.length} Items
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-8 lg:gap-10">
                {categoryProducts.map((product) => (
                  <motion.div 
                    key={product.id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="group flex flex-col theme-surface rounded-[2rem] overflow-hidden border theme-border shadow-soft hover:shadow-luxury transition-all duration-500 h-[380px] sm:h-[520px]"
                  >
                    {/* Image Container - Fixed Aspect Ratio */}
                    <div 
                      className="relative w-full h-48 sm:h-72 overflow-hidden cursor-pointer shrink-0 bg-neutral-100 dark:bg-neutral-900"
                      onClick={() => setSelectedProduct(product)}
                    >
                      <img 
                        src={product.image} 
                        className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" 
                        alt={product.nameEn}
                        referrerPolicy="no-referrer"
                      />
                      
                      {/* Stock Badges */}
                      <div className="absolute top-4 left-4 flex flex-col gap-2">
                        {product.stock <= 0 ? (
                          <span className="bg-black/80 backdrop-blur-md text-white text-[8px] sm:text-[10px] font-black uppercase px-3 py-1.5 rounded-full tracking-widest border border-white/10">
                            Sold Out
                          </span>
                        ) : product.stock < 5 && (
                          <span className="bg-error text-white text-[8px] sm:text-[10px] font-black uppercase px-3 py-1.5 rounded-full tracking-widest shadow-glow">
                            Limited
                          </span>
                        )}
                      </div>

                      {/* Overlay Gradient */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    </div>

                    {/* Content Area - Flex Grow to fill space */}
                    <div className="flex-1 p-4 sm:p-8 flex flex-col justify-between text-left">
                      <div className="space-y-2 sm:space-y-4">
                        <h3 className="text-sm sm:text-2xl font-black theme-text uppercase tracking-tight line-clamp-1 group-hover:text-primary transition-colors">
                          {lang === 'ar' ? product.nameAr : product.nameEn}
                        </h3>
                        <p className="theme-text-muted text-[10px] sm:text-sm leading-relaxed opacity-60 line-clamp-2 sm:line-clamp-3">
                          {lang === 'ar' ? product.descriptionAr : product.descriptionEn}
                        </p>
                      </div>

                      {/* Bottom Section - Fixed Price and Button */}
                      <div className="flex items-center justify-between pt-4 border-t theme-border mt-auto">
                        <div className="flex flex-col">
                          <span className="text-lg sm:text-3xl font-black tracking-tighter text-primary">{product.price.toFixed(2)}</span>
                          <span className="text-[8px] sm:text-[12px] font-black theme-text-muted uppercase tracking-widest">{t.currency}</span>
                        </div>
                        
                        <motion.button 
                          whileHover={{ scale: 1.1, rotate: 90 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => product.stock > 0 && setSelectedProduct(product)}
                          className={`w-10 h-10 sm:w-16 sm:h-16 rounded-full flex items-center justify-center transition-all shadow-glow ${
                            product.stock > 0 
                              ? 'bg-primary text-white hover:bg-primary-dark' 
                              : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-400 cursor-not-allowed'
                          }`}
                        >
                          <Plus className="w-5 h-5 sm:w-8 sm:h-8" />
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {/* --- MINIMALIST BOTTOM CART BAR --- */}
      <AnimatePresence>
        {cartCount > 0 && (
          <motion.div 
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            className="fixed bottom-0 left-0 right-0 z-[400] p-3 sm:p-6 md:p-10"
          >
            <div className="max-w-4xl mx-auto glass-dark rounded-2xl sm:rounded-[3rem] p-1.5 sm:p-4 flex items-center justify-between shadow-luxury border border-white/10">
              <div className="flex items-center gap-3 sm:gap-8 pl-2 sm:pl-6">
                <div className="flex flex-col">
                  <span className="text-white text-sm sm:text-2xl font-black tracking-tighter">{cartTotal.toLocaleString()}</span>
                  <span className="text-white/40 text-[8px] sm:text-[12px] uppercase tracking-widest">{t.currency} Total</span>
                </div>
                <div className="h-5 sm:h-10 w-px bg-white/10"></div>
                <div className="flex flex-col">
                  <span className="text-primary text-sm sm:text-2xl font-black tracking-tighter">{cartCount}</span>
                  <span className="text-white/40 text-[8px] sm:text-[12px] uppercase tracking-widest">Items</span>
                </div>
              </div>

              <button 
                onClick={() => setIsCartOpen(true)}
                className="bg-primary text-white px-4 sm:px-12 py-2.5 sm:py-6 rounded-xl sm:rounded-[2.5rem] font-black uppercase text-[8px] sm:text-sm tracking-[0.2em] sm:tracking-[0.3em] flex items-center gap-2 sm:gap-4 shadow-glow hover:opacity-90 transition-all"
              >
                Review <span className="hidden sm:inline">Order</span> <ArrowRight className={`${lang === 'ar' ? 'rotate-180' : ''} w-3 h-3 sm:w-5 sm:h-5`} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- TABLE SELECTION OVERLAY --- */}
      <AnimatePresence>
        {showTableInput && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[500] theme-bg backdrop-blur-3xl flex items-center justify-center p-4 sm:p-8"
          >
            <div className="w-full max-w-md space-y-8 sm:space-y-12 text-center">
              <div className="space-y-2 sm:space-y-4">
                <h2 className="magazine-title theme-text text-3xl sm:text-5xl">Table</h2>
                <p className="theme-text-muted text-[9px] sm:text-xs font-black uppercase tracking-[0.2em] sm:tracking-[0.4em]">Identify your location</p>
              </div>

              <div className="relative">
                <input 
                  type="text" 
                  placeholder="00" 
                  value={tempTable} 
                  onChange={(e) => setTempTable(e.target.value)}
                  className="w-full bg-transparent border-b-2 theme-border text-primary text-5xl sm:text-7xl md:text-[8vw] font-black text-center outline-none focus:border-primary transition-all placeholder:theme-text-muted/20"
                />
              </div>

              <button 
                onClick={() => { if(tempTable) { onSetTable(tempTable); setShowTableInput(false); } }}
                className="w-full bg-primary text-white py-4 sm:py-6 rounded-full font-black uppercase text-sm sm:text-base tracking-[0.2em] sm:tracking-[0.4em] shadow-glow active:scale-95 transition-all"
              >
                Enter Experience
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- MODALS --- */}
      <AnimatePresence>
        {selectedProduct && (
          <ProductModal 
            product={selectedProduct} 
            lang={lang} 
            onClose={() => setSelectedProduct(null)} 
            onConfirm={(item) => { 
              setCart(prev => [...prev, item]); 
              setSelectedProduct(null); 
            }} 
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isCartOpen && (
          <CartOverlay 
            items={cart} 
            lang={lang} 
            restaurantSettings={restaurantSettings}
            appliedPromo={appliedPromo} 
            promoError={promoError}
            onApplyPromo={handleApplyPromo} 
            onUpdateQty={(pid, delta) => {
              setCart(prev => prev.map(item => 
                item.productId === pid ? {...item, quantity: Math.max(0, item.quantity + delta)} : item
              ).filter(i => i.quantity > 0));
            }} 
            onClose={() => setIsCartOpen(false)} 
            onSubmit={() => { 
              if(!table) { setShowTableInput(true); return; } 
              onPlaceOrder(table, cart, appliedPromo); 
              setCart([]); 
              setAppliedPromo(undefined); 
              setIsCartOpen(false); 
            }} 
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default CustomerMenu;

