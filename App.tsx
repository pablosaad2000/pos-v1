
import React, { useState, useEffect, useCallback } from 'react';
import { UserRole, Order, OrderStatus, OrderItem, Language, ServiceRequest, Product, Category, RestaurantSettings, PromoCode, WorkingHours, UserAccount } from './types';
import { CATEGORIES as INITIAL_CATEGORIES, PRODUCTS as INITIAL_PRODUCTS } from './constants';
import Navbar from './components/Shared/Navbar';
import CustomerMenu from './components/Customer/CustomerMenu';
import CashierDashboard from './components/Cashier/CashierDashboard';
import KitchenDisplay from './components/Kitchen/KitchenDisplay';
import AdminPanel from './components/Admin/AdminPanel';
import { translations } from './translations';

import { getOrders, saveOrders, addOrderToStorage } from './utils/orders';
import { getRequests, saveRequests, addRequestToStorage } from './utils/requests';

const DEFAULT_WORKING_HOURS: WorkingHours[] = [
  { day: 'Monday', open: '09:00', close: '23:00', isClosed: false },
  { day: 'Tuesday', open: '09:00', close: '23:00', isClosed: false },
  { day: 'Wednesday', open: '09:00', close: '23:00', isClosed: false },
  { day: 'Thursday', open: '09:00', close: '23:00', isClosed: false },
  { day: 'Friday', open: '14:00', close: '01:00', isClosed: false },
  { day: 'Saturday', open: '09:00', close: '23:00', isClosed: false },
  { day: 'Sunday', open: '09:00', close: '23:00', isClosed: false },
];

const qbChannel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('qb_sync') : null;

const App: React.FC = () => {
  const [currentRole, setCurrentRole] = useState<UserRole>(UserRole.CUSTOMER);
  const [lang, setLang] = useState<Language>('ar');
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('qb_dark_mode');
    return saved ? JSON.parse(saved) : false;
  });
  
  // Database Initializers
  const [orders, setOrders] = useState<Order[]>(() => getOrders());

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('qb_products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });
  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem('qb_categories');
    return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
  });
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>(() => {
    const saved = localStorage.getItem('qb_promos');
    return saved ? JSON.parse(saved) : [{ code: 'WELCOME10', discountPercentage: 10, isActive: true }];
  });
  const [requests, setRequests] = useState<ServiceRequest[]>(() => {
    const saved = localStorage.getItem('qb_requests');
    return saved ? JSON.parse(saved) : [];
  });
  const [settings, setSettings] = useState<RestaurantSettings>(() => {
    const saved = localStorage.getItem('qb_settings');
    const defaultSettings: RestaurantSettings = {
      nameAr: 'كافيه البرنس',
      nameEn: 'Al Prince Cafe',
      sloganAr: 'أفضل مذاق في المدينة',
      sloganEn: 'Best Taste in Town',
      logo: 'https://cdn-icons-png.flaticon.com/512/1996/1996068.png',
      backgroundImage: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1920&q=80',
      primaryColor: '#f97316',
      accentColor: '#111827',
      currencyAr: 'ج.م',
      currencyEn: 'EGP',
      taxPercentage: 14,
      serviceChargePercentage: 5,
      minOrderValue: 0,
      isOpen: true,
      accounts: [{ id: '1', username: 'admin', password: '123', role: UserRole.ADMIN, fullName: 'المدير العام' }],
      whatsapp: '201000000000',
      phone: '01000000000',
      addressAr: 'القاهرة، مصر',
      addressEn: 'Cairo, Egypt',
      email: 'info@alprince.com',
      receiptHeaderAr: 'أهلاً بكم في كافيه البرنس',
      receiptFooterAr: 'شكراً لزيارتكم',
      autoPrintReceipt: false,
      borderRadius: '2.5rem',
      showIngredients: true,
      workingHours: DEFAULT_WORKING_HOURS
    };
    return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
  });

  const [activeTable, setActiveTable] = useState<string | null>(() => {
    const saved = localStorage.getItem('qb_active_table');
    return saved || null;
  });

  useEffect(() => {
    if (activeTable) {
      localStorage.setItem('qb_active_table', activeTable);
    } else {
      localStorage.removeItem('qb_active_table');
    }
  }, [activeTable]);
  const [isAuthenticated, setIsAuthenticated] = useState(localStorage.getItem('qb_auth') === 'true');
  const [loggedInUser, setLoggedInUser] = useState<UserAccount | null>(() => {
    const saved = localStorage.getItem('qb_user');
    return saved ? JSON.parse(saved) : null;
  });

  const t = translations[lang];

  // Sync with LocalStorage (Our Database)
  // Removed redundant useEffect that caused infinite loops with saveOrders

  useEffect(() => {
    localStorage.setItem('qb_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('qb_categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('qb_dark_mode', JSON.stringify(isDarkMode));
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  useEffect(() => {
    localStorage.setItem('qb_settings', JSON.stringify(settings));
    const root = document.documentElement;
    root.style.setProperty('--primary-color', settings.primaryColor);
    root.style.setProperty('--accent-color', settings.accentColor);
    root.style.setProperty('--border-radius', settings.borderRadius);
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('qb_promos', JSON.stringify(promoCodes));
  }, [promoCodes]);

  useEffect(() => {
    localStorage.setItem('qb_auth', isAuthenticated.toString());
    if (loggedInUser) localStorage.setItem('qb_user', JSON.stringify(loggedInUser));
    else localStorage.removeItem('qb_user');
  }, [isAuthenticated, loggedInUser]);

  useEffect(() => {
    const handleSync = (key: string | null, value: string | null) => {
      if (!key || value === null) return;
      
      try {
        const parsedValue = JSON.parse(value);
        
        switch (key) {
          case 'qb_orders':
            setOrders(prev => JSON.stringify(prev) === value ? prev : parsedValue);
            break;
          case 'qb_requests':
            setRequests(prev => JSON.stringify(prev) === value ? prev : parsedValue);
            break;
          case 'qb_products':
            setProducts(prev => JSON.stringify(prev) === value ? prev : parsedValue);
            break;
          case 'qb_categories':
            setCategories(prev => JSON.stringify(prev) === value ? prev : parsedValue);
            break;
          case 'qb_settings':
            setSettings(prev => JSON.stringify(prev) === value ? prev : parsedValue);
            break;
          case 'qb_promos':
            setPromoCodes(prev => JSON.stringify(prev) === value ? prev : parsedValue);
            break;
          case 'qb_active_table':
            if (activeTable !== value) setActiveTable(value);
            break;
          case 'qb_auth':
            const isAuth = value === 'true';
            if (isAuthenticated !== isAuth) setIsAuthenticated(isAuth);
            break;
          case 'qb_user':
            setLoggedInUser(prev => JSON.stringify(prev) === value ? prev : parsedValue);
            break;
        }
      } catch (e) {
        console.error("Error parsing sync value for key:", key, e);
      }
    };

    const handleStorage = (e: StorageEvent) => handleSync(e.key, e.newValue);
    const handleBroadcast = (e: MessageEvent) => handleSync(e.data.key, e.data.value);

    const handleManualSyncEvent = () => {
      console.log("[DEBUG] Manual sync triggered via event");
      const currentOrders = getOrders();
      setOrders(prev => {
        const ordersStr = JSON.stringify(currentOrders);
        if (JSON.stringify(prev) === ordersStr) return prev;
        return currentOrders;
      });
      
      const currentRequests = getRequests();
      setRequests(prev => {
        const requestsStr = JSON.stringify(currentRequests);
        if (JSON.stringify(prev) === requestsStr) return prev;
        return currentRequests;
      });
    };

    window.addEventListener('storage', handleStorage);
    qbChannel?.addEventListener('message', handleBroadcast);
    window.addEventListener('ordersUpdated', handleManualSyncEvent);
    window.addEventListener('requestsUpdated', handleManualSyncEvent);

    return () => {
      window.removeEventListener('storage', handleStorage);
      qbChannel?.removeEventListener('message', handleBroadcast);
      window.removeEventListener('ordersUpdated', handleManualSyncEvent);
      window.removeEventListener('requestsUpdated', handleManualSyncEvent);
    };
  }, [activeTable, isAuthenticated]);

  const playNotification = useCallback(() => {
    const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
    audio.play().catch(() => {});
  }, []);

  useEffect(() => {
    if (Array.isArray(orders) && orders.length > 0) {
      const lastOrder = orders[0];
      if (lastOrder.status === OrderStatus.NEW && Date.now() - lastOrder.createdAt < 3000) {
        playNotification();
      }
    }
  }, [Array.isArray(orders) ? orders.length : 0, playNotification]);

  useEffect(() => {
    if (requests.length > 0) {
      const lastReq = requests[0];
      if (lastReq.status === 'PENDING' && Date.now() - lastReq.createdAt < 3000) {
        playNotification();
      }
    }
  }, [requests.length, playNotification]);

  const handleHashChange = useCallback(() => {
    const hash = window.location.hash;
    const urlParams = new URLSearchParams(window.location.search || hash.split('?')[1]);
    const tableNum = urlParams.get('table');
    
    if (tableNum) {
      setActiveTable(tableNum);
    }

    let roleToSet = UserRole.CUSTOMER;
    if (hash.includes('/cashier')) roleToSet = UserRole.CASHIER;
    else if (hash.includes('/kitchen')) roleToSet = UserRole.KITCHEN;
    else if (hash.includes('/admin')) roleToSet = UserRole.ADMIN;
    
    setCurrentRole(roleToSet);
  }, []);

  useEffect(() => {
    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [handleHashChange]);

  const addOrder = (tableNum: string, items: OrderItem[], appliedPromo?: PromoCode, customId?: string) => {
    if (!settings.isOpen) {
      alert(lang === 'ar' ? 'عذراً، المطعم مغلق حالياً' : 'Sorry, the restaurant is currently closed.');
      return;
    }

    const subtotal = items.reduce((s, i) => s + (i.price || 0) * (i.quantity || 0), 0);
    const tax = (subtotal * (settings.taxPercentage || 0)) / 100;
    const service = (subtotal * (settings.serviceChargePercentage || 0)) / 100;
    const discount = appliedPromo ? (subtotal * (appliedPromo.discountPercentage || 0)) / 100 : 0;
    const total = subtotal + tax + service - discount;

    const newOrder: Order = {
      id: customId || Math.random().toString(36).substr(2, 6).toUpperCase(),
      tableNumber: tableNum || 'POS',
      items,
      subtotal,
      tax,
      discount,
      total,
      status: OrderStatus.NEW,
      createdAt: Date.now(),
      paymentStatus: 'UNPAID'
    };

    console.log("[DEBUG] Creating order:", newOrder);

    const updatedProducts = products.map(p => {
      const itemInOrder = items.find(i => i.productId === p.id);
      if (itemInOrder) {
        return { ...p, stock: Math.max(0, (p.stock || 0) - (itemInOrder.quantity || 0)) };
      }
      return p;
    });
    
    // Update products and broadcast
    setProducts(updatedProducts);
    const productsValue = JSON.stringify(updatedProducts);
    localStorage.setItem('qb_products', productsValue);
    qbChannel?.postMessage({ key: 'qb_products', value: productsValue });

    addOrderToStorage(newOrder);
    
    // Play notification for cashier/kitchen if order is from customer
    if (tableNum !== 'POS') {
      playNotification();
    }
  };

  const updateOrderStatus = useCallback((id: string, newStatus: OrderStatus) => {
    const currentOrders = getOrders();
    const orderToUpdate = currentOrders.find(o => o.id === id);
    if (!orderToUpdate) return;

    if (newStatus === OrderStatus.CANCELLED && orderToUpdate.status !== OrderStatus.CANCELLED) {
      setProducts(prevProducts => {
        const updated = prevProducts.map(p => {
          const itemInOrder = orderToUpdate.items.find(i => i.productId === p.id);
          return itemInOrder ? { ...p, stock: p.stock + itemInOrder.quantity } : p;
        });
        localStorage.setItem('qb_products', JSON.stringify(updated));
        qbChannel?.postMessage({ key: 'qb_products', value: JSON.stringify(updated) });
        return updated;
      });
    }

    const updated = currentOrders.map(o => o.id === id ? { ...o, status: newStatus } : o);
    saveOrders(updated);
  }, []);

  const markOrderPaid = useCallback((id: string) => {
    const currentOrders = getOrders();
    const updated: Order[] = currentOrders.map(o => o.id === id ? {...o, paymentStatus: 'PAID', status: OrderStatus.COMPLETED} : o);
    saveOrders(updated);
  }, []);

  const resolveRequest = useCallback((id: string) => {
    const currentRequests = getRequests();
    const updated: ServiceRequest[] = currentRequests.filter(r => r.id !== id);
    saveRequests(updated);
  }, []);

  const requestService = useCallback((type: 'WAITER' | 'BILL') => {
    const newReq: ServiceRequest = { id: Date.now().toString(), tableNumber: activeTable || '?', type, status: 'PENDING', createdAt: Date.now() };
    addRequestToStorage(newReq);
  }, [activeTable]);

  const handleLogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const user = formData.get('username') as string;
    const pass = formData.get('password') as string;

    const account = settings.accounts.find(a => a.username === user && a.password === pass);
    if (account) {
      setIsAuthenticated(true);
      setLoggedInUser(account);
      if (account.role === UserRole.ADMIN) window.location.hash = '#/admin';
      else if (account.role === UserRole.CASHIER) window.location.hash = '#/cashier';
      else if (account.role === UserRole.KITCHEN) window.location.hash = '#/kitchen';
    } else {
      alert(t.loginError);
    }
  };

  const handleImportDatabase = (json: string) => {
    try {
      const data = JSON.parse(json);
      if (data.products) setProducts(data.products);
      if (data.categories) setCategories(data.categories);
      if (data.settings) setSettings(data.settings);
      if (data.orders) setOrders(data.orders);
      if (data.promos) setPromoCodes(data.promos);
      alert(lang === 'ar' ? 'تم استيراد قاعدة البيانات بنجاح!' : 'Database imported successfully!');
      window.location.reload();
    } catch (e) {
      alert(lang === 'ar' ? 'فشل استيراد قاعدة البيانات، الملف غير صالح' : 'Database import failed, invalid file');
    }
  };

  return (
    <div 
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className={`min-h-screen theme-bg theme-text flex flex-col ${lang === 'ar' ? 'font-arabic' : ''}`}
    >
      <Navbar 
        role={currentRole} 
        table={activeTable} 
        lang={lang} 
        restaurantName={lang === 'ar' ? settings.nameAr : settings.nameEn}
        logo={settings.logo}
        isDarkMode={isDarkMode}
        onLangToggle={() => setLang(l => l === 'en' ? 'ar' : 'en')} 
        onThemeToggle={() => setIsDarkMode(!isDarkMode)}
        onLogout={isAuthenticated ? () => { setIsAuthenticated(false); setLoggedInUser(null); localStorage.removeItem('qb_auth'); window.location.hash = '#/'; } : undefined}
      />
      
      <main className="flex-1 relative overflow-hidden theme-bg">
        {currentRole !== UserRole.CUSTOMER && !isAuthenticated ? (
          <div className="flex items-center justify-center h-[80vh] px-4">
            <div className="theme-surface p-12 rounded-[3.5rem] shadow-heavy border theme-border max-w-sm w-full text-center">
              <img src={settings.logo} className="w-24 h-24 mx-auto mb-8 rounded-[2rem] object-contain shadow-soft border-4 theme-border bg-white" />
              <h2 className="text-2xl font-black mb-2 uppercase tracking-tighter theme-text">{t.loginTitle}</h2>
              <p className="text-[10px] theme-text-muted font-black mb-8 uppercase tracking-widest">{currentRole} STAFF ACCESS</p>
              <form onSubmit={handleLogin} className="space-y-4">
                <input name="username" type="text" placeholder={t.username} className="w-full p-5 theme-bg rounded-2xl border theme-border font-bold outline-none focus:ring-2 focus:ring-primary theme-text" required />
                <input name="password" type="password" placeholder={t.password} className="w-full p-5 theme-bg rounded-2xl border theme-border font-bold outline-none focus:ring-2 focus:ring-primary theme-text" required />
                <button type="submit" className="w-full bg-primary text-white py-5 rounded-2xl font-black shadow-xl hover:opacity-90 transition-all uppercase tracking-widest">
                  {t.loginAction}
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="h-full overflow-y-auto no-scrollbar">
            {currentRole === UserRole.CUSTOMER && (
              <CustomerMenu 
                table={activeTable} categories={categories} products={products} lang={lang} restaurantSettings={settings} promoCodes={promoCodes} orders={(Array.isArray(orders) ? orders : []).filter(o => o && o.tableNumber === activeTable)} waitTime={12} onPlaceOrder={addOrder}
                onRequestService={requestService}
                onSetTable={(num) => { setActiveTable(num); }}
              />
            )}
            {currentRole === UserRole.CASHIER && (loggedInUser?.role === UserRole.CASHIER || loggedInUser?.role === UserRole.ADMIN) && (
              <CashierDashboard 
                orders={orders} 
                requests={requests} 
                lang={lang} 
                settings={settings}
                products={products}
                categories={categories}
                onUpdateStatus={updateOrderStatus} 
                onMarkPaid={markOrderPaid} 
                onResolveRequest={resolveRequest} 
                onPlaceOrder={addOrder}
              />
            )}
            {currentRole === UserRole.KITCHEN && (loggedInUser?.role === UserRole.KITCHEN || loggedInUser?.role === UserRole.ADMIN) && (
              <KitchenDisplay orders={(Array.isArray(orders) ? orders : []).filter(o => o && [OrderStatus.NEW, OrderStatus.CONFIRMED, OrderStatus.PREPARING].includes(o.status))} lang={lang} logo={settings.logo} onUpdateStatus={updateOrderStatus} />
            )}
            {currentRole === UserRole.ADMIN && loggedInUser?.role === UserRole.ADMIN && (
              <AdminPanel 
                orders={orders} products={products} categories={categories} settings={settings} promoCodes={promoCodes} lang={lang} 
                onUpdateSettings={setSettings} 
                onAddProduct={p => setProducts(prev => [p, ...prev])} 
                onUpdateProduct={p => setProducts(prev => prev.map(item => item.id === p.id ? p : item))} 
                onDeleteProduct={id => setProducts(prev => prev.filter(p => p.id !== id))} 
                onAddCategory={(en, ar, img) => setCategories(prev => [...prev, { id: 'cat' + Date.now(), nameEn: en, nameAr: ar, image: img }])} 
                onUpdateCategory={(id, en, ar, img) => setCategories(prev => prev.map(c => c.id === id ? { ...c, nameEn: en, nameAr: ar, image: img } : c))} 
                onDeleteCategory={id => setCategories(prev => prev.filter(c => c.id !== id))} 
                onAddPromo={promo => setPromoCodes(prev => [...prev, promo])} 
                onDeletePromo={code => setPromoCodes(prev => prev.filter(p => p.code !== code))} 
                onClearData={() => { 
                  if(confirm('مسح كافة البيانات؟')) { 
                    setOrders([]); 
                    setRequests([]); 
                    saveOrders([]);
                    saveRequests([]);
                  } 
                }} 
                onImportDB={handleImportDatabase}
              />
            )}
          </div>
        )}
      </main>

      {/* Semi-hidden navigation for quick access between roles */}
      <div className="fixed bottom-4 left-4 flex gap-2 z-[100] opacity-10 hover:opacity-100 transition-opacity">
        {(['/', '/cashier', '/kitchen', '/admin'] as const).map(path => (
          <button 
            key={path} 
            onClick={() => window.location.hash = `#${path}`} 
            className="theme-surface p-2 rounded-lg border theme-border text-[8px] font-bold theme-text uppercase hover:bg-primary hover:text-white transition-all"
          >
            {path.replace('/', '') || 'MENU'}
          </button>
        ))}
      </div>
    </div>
  );
};

export default App;
