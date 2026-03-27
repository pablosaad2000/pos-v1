
import React, { useState, useMemo, useEffect } from 'react';
import { Order, OrderStatus, Language, ServiceRequest, Product, Category, OrderItem, RestaurantSettings } from '../../types';
import { translations } from '../../translations';
import { PrinterService } from '../../utils/printer';
import { getOrders } from '../../utils/orders';

interface CashierDashboardProps {
  orders: Order[]; // We'll keep the prop for compatibility but use local state for "FORCE"
  requests: ServiceRequest[];
  lang: Language;
  settings: RestaurantSettings;
  products: Product[];
  categories: Category[];
  onUpdateStatus: (id: string, status: OrderStatus) => void;
  onMarkPaid: (id: string) => void;
  onResolveRequest: (id: string) => void;
  onPlaceOrder: (table: string, items: OrderItem[], appliedPromo?: any, customId?: string) => void;
}

const CashierDashboard: React.FC<CashierDashboardProps> = ({ orders, requests, lang, settings, products, categories, onUpdateStatus, onMarkPaid, onResolveRequest, onPlaceOrder }) => {
  const [view, setView] = useState<'ORDERS' | 'POS' | 'HISTORY'>('ORDERS');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [posCart, setPosCart] = useState<OrderItem[]>([]);
  const [posTable, setPosTable] = useState('');
  const [posCategory, setPosCategory] = useState(categories[0]?.id || '');
  const [posSearch, setPosSearch] = useState('');
  const [isPrinting, setIsPrinting] = useState(false);
  const [isOpeningDrawer, setIsOpeningDrawer] = useState(false);
  
  const t = translations[lang];
  const logo = settings.logo;
  const restaurantName = lang === 'ar' ? settings.nameAr : settings.nameEn;

  const activeOrders = useMemo(() => 
    orders
      .filter(o => o.status !== OrderStatus.COMPLETED && o.status !== OrderStatus.CANCELLED)
      .sort((a, b) => b.createdAt - a.createdAt),
    [orders]
  );
  
  const historyOrders = useMemo(() => 
    orders
      .filter(o => o.status === OrderStatus.COMPLETED || o.status === OrderStatus.CANCELLED)
      .sort((a, b) => b.createdAt - a.createdAt),
    [orders]
  );

  const selectedOrder = useMemo(() => orders.find(o => o.id === selectedOrderId), [orders, selectedOrderId]);

  const filteredPOSProducts = useMemo(() => 
    products.filter(p => 
      p.categoryId === posCategory && 
      (posSearch === '' || (lang === 'ar' ? p.nameAr : p.nameEn).toLowerCase().includes(posSearch.toLowerCase()))
    ),
    [posCategory, products, posSearch, lang]
  );

  const addToPOSCart = (product: Product) => {
    setPosCart(prev => {
      const existing = prev.find(i => i.productId === product.id);
      if (existing) {
        return prev.map(i => i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, {
        productId: product.id,
        name: lang === 'ar' ? product.nameAr : product.nameEn,
        quantity: 1,
        price: product.price
      }];
    });
  };

  const updatePOSQty = (pid: string, delta: number) => {
    setPosCart(prev => prev.map(i => i.productId === pid ? { ...i, quantity: Math.max(0, i.quantity + delta) } : i).filter(i => i.quantity > 0));
  };

  const handlePrint = async (order: Order) => {
    if (!settings.printerConfig) {
      // Fallback to browser print if no printer config
      handleBrowserPrint(order);
      return;
    }
    setIsPrinting(true);
    try {
      const data = PrinterService.generateReceiptData(order, settings);
      await PrinterService.print(data, settings.printerConfig);
    } catch (e) {
      console.error(e);
      // Fallback to browser print on failure
      handleBrowserPrint(order);
    } finally {
      setIsPrinting(false);
    }
  };

  const handleBrowserPrint = (order: Order) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    
    const itemsHtml = order.items.map(i => `
      <div style="display:flex; justify-content:space-between; margin-bottom:5px; font-size:12px;">
        <span>${i.quantity}x ${i.name}</span>
        <span>${(i.price * i.quantity).toFixed(2)} ${t.currency}</span>
      </div>
    `).join('');

    printWindow.document.write(`
      <html>
        <head>
          <title>Receipt #${order.id}</title>
          <style>
            @font-face { font-family: 'Cairo'; src: url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap'); }
            body { font-family: 'Cairo', sans-serif; width: 80mm; padding: 10px; margin: 0 auto; text-align: center; color: #111827; }
            .header img { width: 50px; height: 50px; object-fit: contain; margin-bottom: 5px; }
            .header h1 { margin: 0; font-size: 18px; font-weight: 900; }
            .info { font-size: 10px; margin: 10px 0; border-top: 1px dashed #E5E7EB; border-bottom: 1px dashed #E5E7EB; padding: 5px 0; }
            .item-list { text-align: left; margin: 15px 0; font-size: 11px; }
            .total { display: flex; justify-content: space-between; font-size: 16px; font-weight: 900; border-top: 2px solid #111827; padding-top: 10px; }
            .footer { font-size: 9px; margin-top: 20px; opacity: 0.6; }
          </style>
        </head>
        <body dir="${lang === 'ar' ? 'rtl' : 'ltr'}">
          <div class="header">
            <img src="${logo}" />
            <h1>${restaurantName}</h1>
          </div>
          <div class="info">
            <div>Table: ${order.tableNumber} | Order ID: #${order.id}</div>
            <div>Date: ${new Date(order.createdAt).toLocaleString()}</div>
          </div>
          <div class="item-list">${itemsHtml}</div>
          <div class="total">
            <span>${t.total}:</span>
            <span>${order.total.toFixed(2)} ${t.currency}</span>
          </div>
          <div class="footer">
            <p>Thank you for choosing ${restaurantName}!</p>
            <p>شكراً لزيارتكم لـ ${restaurantName}!</p>
          </div>
          <script>window.onload = () => { window.print(); window.close(); };</script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleOpenDrawer = async () => {
    if (!settings.printerConfig) {
      alert(lang === 'ar' ? 'يرجى إعداد الطابعة في لوحة الإدارة أولاً.' : 'Please configure printer settings in Admin Panel first.');
      return;
    }
    setIsOpeningDrawer(true);
    try {
      const data = PrinterService.generateReceiptData(orders[0] || { 
        id: '0', 
        tableNumber: '0', 
        items: [], 
        status: OrderStatus.NEW, 
        paymentStatus: 'UNPAID', 
        subtotal: 0,
        tax: 0,
        discount: 0,
        total: 0, 
        createdAt: Date.now() 
      }, settings, true);
      await PrinterService.print(data, settings.printerConfig);
    } catch (e) {
      console.error(e);
      alert(lang === 'ar' ? 'فشل فتح الدرج.' : 'Failed to open drawer.');
    } finally {
      setIsOpeningDrawer(false);
    }
  };

  const handlePOSSubmit = async () => {
    if (!posTable) {
      alert(lang === 'ar' ? 'يرجى تحديد رقم الطاولة' : 'Please set a table number');
      return;
    }
    if (posCart.length === 0) return;
    
    const orderId = Math.random().toString(36).substr(2, 6).toUpperCase();
    onPlaceOrder(posTable, posCart, undefined, orderId);
    
    // Auto print if enabled
    if (settings.printerConfig?.autoPrint) {
      const subtotal = posCart.reduce((s, i) => s + i.price * i.quantity, 0);
      const tax = (subtotal * settings.taxPercentage) / 100;
      const service = (subtotal * settings.serviceChargePercentage) / 100;
      const total = subtotal + tax + service;

      const newOrder: Order = {
        id: orderId,
        tableNumber: posTable,
        items: posCart,
        status: OrderStatus.NEW,
        paymentStatus: 'UNPAID',
        subtotal,
        tax,
        discount: 0,
        total,
        createdAt: Date.now()
      };
      handlePrint(newOrder);
    }

    // Auto drawer if enabled
    if (settings.printerConfig?.autoOpenDrawer) {
      handleOpenDrawer();
    }

    setPosCart([]);
    setPosTable('');
    setView('ORDERS');
  };

  const totalRevenue = orders.filter(o => o.paymentStatus === 'PAID').reduce((s,o)=>s+o.total,0);

  const handleManualSync = () => {
    window.dispatchEvent(new Event('ordersUpdated'));
  };

  return (
    <div className="h-full flex theme-bg overflow-hidden">
      {/* Sidebar - Requests & Quick Info */}
      <div className="hidden lg:flex w-96 theme-surface border-r theme-border flex-col shadow-soft z-10">
        <div className="p-6 border-b theme-elevated">
          <h2 className="text-xl font-black uppercase tracking-tight theme-text">{t.serviceRequests}</h2>
          <p className="text-[10px] theme-text-muted mt-1 uppercase tracking-widest">{requests.length} Alerts Active</p>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar">
          {requests.map(req => (
            <div key={req.id} className="bg-orange-500/10 border border-orange-500/20 p-6 rounded-[2rem] relative animate-pulse shadow-sm">
              <div className="flex justify-between items-start mb-3">
                <span className="bg-orange-500 text-white px-3 py-1 rounded-lg text-[10px] font-black uppercase">
                  {req.type === 'WAITER' ? t.callWaiter : t.requestBill}
                </span>
                <span className="text-[10px] text-orange-500/60 font-black">{Math.floor((Date.now() - req.createdAt) / 60000)}m ago</span>
              </div>
              <h4 className="text-2xl font-black theme-text mb-4">{t.table} {req.tableNumber}</h4>
              <button onClick={() => onResolveRequest(req.id)} className="w-full theme-surface text-orange-600 border theme-border py-3 rounded-xl text-[11px] font-black shadow-sm hover:bg-orange-600 hover:text-white transition-all uppercase">RESOLVE</button>
            </div>
          ))}
          {requests.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center theme-text-muted p-12 opacity-20">
              <i className="fas fa-check-circle text-7xl mb-6"></i>
              <p className="text-[12px] font-black uppercase tracking-widest">All Clear</p>
            </div>
          )}
        </div>
        <div className="p-8 border-t theme-border theme-bg">
          <div className="flex justify-between items-center">
            <span className="text-[12px] font-black theme-text-muted uppercase tracking-widest">Revenue Today</span>
            <span className="text-2xl font-black text-success">{totalRevenue.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header Navigation */}
        <div className="p-6 theme-surface border-b theme-border flex flex-col sm:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-6">
            <button 
              onClick={handleManualSync} 
              className="w-12 h-12 rounded-xl theme-bg border theme-border flex items-center justify-center theme-text-muted hover:text-primary transition-all active:scale-95"
              title="Sync Now"
            >
              <i className="fas fa-sync-alt text-lg"></i>
            </button>
            <div className="flex theme-bg p-1.5 rounded-2xl border theme-border">
              <button onClick={() => setView('ORDERS')} className={`px-8 py-3 rounded-xl text-[12px] font-black uppercase transition-all ${view === 'ORDERS' ? 'bg-primary text-white shadow-soft' : 'theme-text-muted'}`}>
                <i className="fas fa-list-ul mr-2"></i> {lang === 'ar' ? 'النشطة' : 'Active'}
              </button>
              <button onClick={() => setView('HISTORY')} className={`px-8 py-3 rounded-xl text-[12px] font-black uppercase transition-all ${view === 'HISTORY' ? 'bg-primary text-white shadow-soft' : 'theme-text-muted'}`}>
                <i className="fas fa-history mr-2"></i> {lang === 'ar' ? 'السجل' : 'History'}
              </button>
              <button onClick={() => setView('POS')} className={`px-8 py-3 rounded-xl text-[12px] font-black uppercase transition-all ${view === 'POS' ? 'bg-primary text-white shadow-soft' : 'theme-text-muted'}`}>
                <i className="fas fa-plus-circle mr-2"></i> {lang === 'ar' ? 'طلب جديد' : 'New Order'}
              </button>
            </div>
          </div>
          <div className="relative w-full max-w-sm">
            <i className="fas fa-search absolute left-5 top-1/2 -translate-y-1/2 theme-text-muted text-lg"></i>
            <input 
              type="text" 
              placeholder={t.search} 
              value={view === 'POS' ? posSearch : ''} 
              onChange={(e) => view === 'POS' && setPosSearch(e.target.value)}
              className="w-full theme-bg p-4 pl-12 rounded-2xl border theme-border font-bold text-sm outline-none focus:ring-2 focus:ring-primary/20 theme-text"
            />
          </div>
        </div>

        {/* Content Area */}
        {view === 'ORDERS' ? (
          <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 content-start no-scrollbar">
            {activeOrders.map(order => (
              <div key={order.id} onClick={() => setSelectedOrderId(order.id)} className="theme-surface rounded-[2rem] p-6 shadow-soft border theme-border cursor-pointer hover:border-primary transition-all group relative overflow-hidden">
                {order.status === OrderStatus.NEW && (
                  <div className="absolute top-0 right-0 bg-primary text-white text-[10px] font-black px-4 py-1.5 rounded-bl-xl uppercase tracking-widest animate-pulse">NEW</div>
                )}
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-2xl font-black theme-text tracking-tight">{t.table} {order.tableNumber}</h3>
                    <p className="text-[10px] font-black theme-text-muted mt-1 uppercase tracking-widest">#{order.id}</p>
                  </div>
                  <div className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase ${
                    order.status === OrderStatus.READY ? 'bg-success/10 text-success' : 
                    order.status === OrderStatus.NEW ? 'bg-primary text-white' : 'theme-bg theme-text-muted'
                  }`}>
                    {t[order.status.toLowerCase() as keyof typeof t] || order.status}
                  </div>
                </div>
                <div className="pt-4 border-t theme-border flex items-center justify-between">
                  <span className="text-xl font-black theme-text tracking-tight">{order.total.toFixed(2)} {t.currency}</span>
                  <div className="flex gap-2">
                    {order.paymentStatus === 'PAID' && <span className="bg-success/10 text-success px-2 py-1 rounded text-[9px] font-black uppercase">PAID</span>}
                    <i className="fas fa-chevron-right theme-text-muted group-hover:text-primary group-hover:translate-x-1 transition-all text-xs"></i>
                  </div>
                </div>
              </div>
            ))}
            {activeOrders.length === 0 && (
              <div className="col-span-full py-32 flex flex-col items-center justify-center theme-text-muted opacity-10">
                <i className="fas fa-receipt text-9xl mb-8"></i>
                <p className="text-xl font-black uppercase tracking-[0.2em]">{t.noOrders}</p>
              </div>
            )}
          </div>
        ) : view === 'HISTORY' ? (
          <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 content-start no-scrollbar">
            {historyOrders.map(order => (
              <div key={order.id} onClick={() => setSelectedOrderId(order.id)} className="theme-surface rounded-[2rem] p-6 shadow-soft border theme-border cursor-pointer hover:border-primary transition-all group opacity-70 hover:opacity-100">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-2xl font-black theme-text tracking-tight">{t.table} {order.tableNumber}</h3>
                    <p className="text-[10px] font-black theme-text-muted mt-1 uppercase tracking-widest">#{order.id}</p>
                  </div>
                  <div className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase ${
                    order.status === OrderStatus.COMPLETED ? 'bg-success/10 text-success' : 'bg-red-500/10 text-red-500'
                  }`}>
                    {t[order.status.toLowerCase() as keyof typeof t] || order.status}
                  </div>
                </div>
                <div className="pt-4 border-t theme-border flex items-center justify-between">
                  <span className="text-xl font-black theme-text tracking-tight">{order.total.toFixed(2)} {t.currency}</span>
                  <div className="flex gap-2">
                    <span className="text-[9px] font-black theme-text-muted uppercase">{new Date(order.createdAt).toLocaleDateString()}</span>
                    <i className="fas fa-chevron-right theme-text-muted group-hover:text-primary group-hover:translate-x-1 transition-all text-xs"></i>
                  </div>
                </div>
              </div>
            ))}
            {historyOrders.length === 0 && (
              <div className="col-span-full py-32 flex flex-col items-center justify-center theme-text-muted opacity-10">
                <i className="fas fa-history text-9xl mb-8"></i>
                <p className="text-xl font-black uppercase tracking-[0.2em]">No History</p>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 flex overflow-hidden">
            {/* POS Product Selector */}
            <div className="flex-1 flex flex-col theme-bg overflow-hidden">
              <div className="p-6 overflow-x-auto no-scrollbar border-b theme-border flex gap-4 theme-surface">
                {categories.map(cat => (
                  <button 
                    key={cat.id} 
                    onClick={() => setPosCategory(cat.id)}
                    className={`px-8 py-4 rounded-2xl text-[12px] font-black uppercase whitespace-nowrap transition-all border-2 ${posCategory === cat.id ? 'bg-primary border-primary text-white shadow-glow' : 'theme-bg border-transparent theme-text-muted'}`}
                  >
                    {lang === 'ar' ? cat.nameAr : cat.nameEn}
                  </button>
                ))}
              </div>
              <div className="flex-1 overflow-y-auto p-8 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6 no-scrollbar">
                {filteredPOSProducts.map(p => (
                  <button 
                    key={p.id} 
                    onClick={() => addToPOSCart(p)}
                    className="theme-surface p-6 rounded-[2.5rem] border theme-border shadow-soft flex flex-col items-center text-center gap-4 hover:border-primary active:scale-95 transition-all"
                  >
                    <img src={p.image} className="w-28 h-28 rounded-2xl object-cover shadow-luxury" />
                    <h4 className="text-sm font-black theme-text">{lang === 'ar' ? p.nameAr : p.nameEn}</h4>
                    <span className="text-xs font-black text-primary">{p.price.toFixed(2)} {t.currency}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* POS Cart Sidebar */}
            <div className="w-[450px] theme-surface border-l theme-border flex flex-col shadow-soft">
              <div className="p-8 theme-elevated shrink-0">
                <h3 className="text-2xl font-black uppercase tracking-tight theme-text">{lang === 'ar' ? 'سلة الطلب' : 'Current Order'}</h3>
                <div className="mt-6">
                  <input 
                    type="text" 
                    placeholder={lang === 'ar' ? 'رقم الطاولة' : 'Table #'} 
                    value={posTable} 
                    onChange={e => setPosTable(e.target.value)}
                    className="w-full theme-bg p-6 rounded-2xl text-center text-4xl font-black outline-none border theme-border focus:border-primary transition-all theme-text"
                  />
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-8 space-y-6 no-scrollbar">
                {posCart.map(item => (
                  <div key={item.productId} className="flex justify-between items-center border-b theme-border pb-6">
                    <div className="flex-1">
                      <h4 className="text-sm font-black theme-text">{item.name}</h4>
                      <span className="text-xs font-bold theme-text-muted">{item.price.toFixed(2)} x {item.quantity}</span>
                    </div>
                    <div className="flex items-center gap-4 theme-bg rounded-2xl p-2">
                      <button onClick={() => updatePOSQty(item.productId, -1)} className="w-10 h-10 flex items-center justify-center theme-text-muted"><i className="fas fa-minus text-xs"></i></button>
                      <span className="w-6 text-center font-black text-sm theme-text">{item.quantity}</span>
                      <button onClick={() => updatePOSQty(item.productId, 1)} className="w-10 h-10 flex items-center justify-center theme-text-muted"><i className="fas fa-plus text-xs"></i></button>
                    </div>
                  </div>
                ))}
                {posCart.length === 0 && (
                  <div className="h-full flex flex-col items-center justify-center theme-text-muted opacity-20 py-24">
                    <i className="fas fa-shopping-basket text-7xl mb-6"></i>
                    <p className="text-[12px] font-black uppercase tracking-widest">Cart is Empty</p>
                  </div>
                )}
              </div>
              <div className="p-10 border-t theme-border theme-bg">
                <div className="flex justify-between items-end mb-8">
                  <span className="text-[12px] font-black theme-text-muted uppercase tracking-widest">Total Bill</span>
                  <div className="text-right">
                    <span className="text-5xl font-black theme-text tracking-tighter">
                      {posCart.reduce((s,i) => s + i.price * i.quantity, 0).toFixed(2)}
                    </span>
                    <span className="text-[12px] font-black theme-text-muted ml-2 uppercase">{t.currency}</span>
                  </div>
                </div>
                <button 
                  onClick={handlePOSSubmit}
                  disabled={posCart.length === 0 || !posTable}
                  className="w-full bg-primary text-white py-6 rounded-full font-black text-lg uppercase shadow-glow disabled:opacity-20 active:scale-95 transition-all"
                >
                  {lang === 'ar' ? 'إتمام الطلب' : 'Complete Order'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="theme-surface w-full max-w-md sm:max-w-xl rounded-[3rem] overflow-hidden shadow-heavy border theme-border animate-slide-up">
            <div className="p-8 border-b border-dashed theme-border flex flex-col items-center theme-elevated">
              <div className="w-16 h-16 theme-bg rounded-2xl flex items-center justify-center mb-4 shadow-soft border theme-border">
                <img src={logo} className="w-full h-full object-contain p-2" />
              </div>
              <h2 className="text-3xl font-black theme-text tracking-tight uppercase">{t.table} {selectedOrder.tableNumber}</h2>
              <p className="text-[10px] theme-text-muted font-black mt-2 tracking-widest">#{selectedOrder.id}</p>
            </div>
            <div className="p-8 max-h-[40vh] overflow-y-auto space-y-4 no-scrollbar">
              {selectedOrder.items.map((item, i) => (
                <div key={i} className="flex justify-between items-center">
                  <span className="theme-text font-black text-sm">{item.quantity}x {item.name}</span>
                  <span className="theme-text-muted font-bold text-sm">{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="p-8 theme-elevated flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-4">
                {selectedOrder.status === OrderStatus.NEW ? (
                  <button onClick={() => { onUpdateStatus(selectedOrder.id, OrderStatus.CONFIRMED); setSelectedOrderId(null); }} className="bg-primary text-white py-4 rounded-2xl font-black uppercase text-[11px] shadow-lg active:scale-95 transition-all">
                    {t.sendToKitchen}
                  </button>
                ) : (
                  <div className="theme-bg theme-text-muted py-4 rounded-2xl font-black uppercase text-[11px] flex items-center justify-center">
                    {t[selectedOrder.status.toLowerCase() as keyof typeof t] || selectedOrder.status}
                  </div>
                )}
                <button 
                  onClick={() => { 
                    const msg = lang === 'ar' ? 'هل أنت متأكد من إلغاء هذا الطلب؟ سيتم استرجاع المخزون تلقائياً.' : 'Are you sure you want to cancel this order? Stock will be restored automatically.';
                    if(window.confirm(msg)) { 
                      onUpdateStatus(selectedOrder.id, OrderStatus.CANCELLED); 
                      setSelectedOrderId(null); 
                    } 
                  }} 
                  className="bg-red-500 text-white py-4 rounded-2xl font-black uppercase text-[11px] shadow-lg active:scale-95 transition-all"
                >
                  {t.rejectOrder}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={() => handlePrint(selectedOrder)} 
                  disabled={isPrinting}
                  className="theme-surface border theme-border theme-text py-4 rounded-2xl font-black text-[11px] active:scale-95 transition-all disabled:opacity-50"
                >
                  <i className={`fas ${isPrinting ? 'fa-spinner fa-spin' : 'fa-print'} mr-2`}></i> {isPrinting ? 'PRINTING...' : 'PRINT BILL'}
                </button>
                <button 
                  onClick={handleOpenDrawer} 
                  disabled={isOpeningDrawer}
                  className="theme-surface border theme-border theme-text py-4 rounded-2xl font-black text-[11px] active:scale-95 transition-all disabled:opacity-50"
                >
                  <i className={`fas ${isOpeningDrawer ? 'fa-spinner fa-spin' : 'fa-wallet'} mr-2`}></i> {isOpeningDrawer ? 'OPENING...' : 'OPEN DRAWER'}
                </button>
              </div>
              <div className="grid grid-cols-1">
                {selectedOrder.paymentStatus === 'UNPAID' ? (
                  <button onClick={() => { onMarkPaid(selectedOrder.id); setSelectedOrderId(null); }} className="bg-success text-white py-4 rounded-2xl font-black text-[11px] shadow-lg active:scale-95 transition-all">SETTLE</button>
                ) : (
                  <span className="bg-success/10 text-success py-4 rounded-2xl font-black text-[11px] text-center">PAID</span>
                )}
              </div>
              <button onClick={() => setSelectedOrderId(null)} className="theme-text-muted text-[10px] font-black uppercase mt-1 p-2 hover:theme-text">Close Window</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CashierDashboard;
