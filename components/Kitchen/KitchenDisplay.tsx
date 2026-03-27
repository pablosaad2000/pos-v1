
import React, { useState, useEffect } from 'react';
import { Order, OrderStatus, Language } from '../../types';
import { translations } from '../../translations';
import { getOrders } from '../../utils/orders';

interface KitchenDisplayProps {
  orders: Order[]; // Keep prop for compatibility
  lang: Language;
  logo: string;
  onUpdateStatus: (id: string, status: OrderStatus) => void;
}

const KitchenDisplay: React.FC<KitchenDisplayProps> = ({ orders, lang, logo, onUpdateStatus }) => {
  const t = translations[lang];

  const activeOrders = React.useMemo(() => {
    return orders.filter(o => [OrderStatus.NEW, OrderStatus.CONFIRMED, OrderStatus.PREPARING].includes(o.status));
  }, [orders]);

  return (
    <div className="h-full theme-bg p-6 flex flex-col">
      <div className="flex justify-between items-center mb-6 sm:mb-10">
        <div className="flex items-center gap-3 sm:gap-6">
          <div className="w-10 h-10 sm:w-16 sm:h-16 theme-surface rounded-xl sm:rounded-3xl flex items-center justify-center p-1.5 sm:p-3 shadow-soft border theme-border">
            <img src={logo} className="w-full h-full object-contain" alt="Logo" />
          </div>
          <h2 className="text-2xl sm:text-5xl font-black theme-text uppercase tracking-tighter">{t.kitchen}</h2>
        </div>
        <div className="flex items-center gap-3 sm:gap-5">
          <div className="w-3 h-3 sm:w-5 sm:h-5 rounded-full bg-primary animate-pulse"></div>
          <span className="theme-text-muted text-[12px] sm:text-xl font-black uppercase tracking-widest">{activeOrders.length} {t.ordersCount}</span>
        </div>
      </div>

      <div className="flex-1 overflow-x-auto no-scrollbar">
        <div className="flex gap-6 sm:gap-10 h-full min-w-max pb-6 sm:pb-10">
          {activeOrders.map(order => (
            <div 
              key={order.id} 
              className={`w-72 sm:w-96 h-full flex flex-col rounded-[2rem] sm:rounded-[3.5rem] overflow-hidden shadow-heavy border-2 sm:border-8 transition-all ${
                order.status === OrderStatus.CONFIRMED ? 'border-blue-500' : 'border-primary'
              }`}
            >
              <div className={`p-6 sm:p-10 flex justify-between items-center ${
                order.status === OrderStatus.CONFIRMED ? 'bg-blue-500' : 'bg-primary'
              }`}>
                <div>
                  <h3 className="text-white font-black text-2xl sm:text-4xl leading-none">{t.table} {order.tableNumber}</h3>
                  <span className="text-white/60 text-[10px] sm:text-[14px] font-black mt-2 sm:mt-4 block tracking-widest uppercase">#{order.id}</span>
                </div>
                <div className="bg-white/20 px-4 sm:px-6 py-2 sm:py-3 rounded-full text-white font-black text-[12px] sm:text-lg uppercase">
                  {Math.floor((Date.now() - order.createdAt) / 60000)}m
                </div>
              </div>

              <div className="flex-1 theme-surface p-6 sm:p-10 overflow-y-auto space-y-4 sm:space-y-8 no-scrollbar">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex gap-4 sm:gap-6 items-start border-b theme-border pb-4 sm:pb-8 last:border-0">
                    <div className="theme-bg theme-text w-10 h-10 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl flex items-center justify-center text-lg sm:text-2xl font-black shrink-0 border theme-border">
                      {item.quantity}
                    </div>
                    <div>
                      <h4 className="text-lg sm:text-2xl font-black theme-text leading-tight">{item.name}</h4>
                      {item.selectedOptions?.map(opt => <p key={opt} className="text-[10px] sm:text-[14px] theme-text-muted font-black uppercase tracking-wider mt-1 sm:mt-2">+ {opt}</p>)}
                      {item.notes && <p className="text-[10px] sm:text-[14px] text-red-500 font-black uppercase mt-2 sm:mt-4 italic">"{item.notes}"</p>}
                    </div>
                  </div>
                ))}
              </div>

              <div className="theme-elevated p-6 sm:p-10 border-t theme-border">
                {[OrderStatus.NEW, OrderStatus.CONFIRMED].includes(order.status) ? (
                  <button 
                    onClick={() => onUpdateStatus(order.id, OrderStatus.PREPARING)}
                    className="w-full bg-blue-500 text-white py-4 sm:py-8 rounded-2xl sm:rounded-[2.5rem] text-lg sm:text-3xl font-black shadow-lg hover:bg-blue-600 transition-all active:scale-95 uppercase tracking-tight"
                  >
                    {t.startCooking}
                  </button>
                ) : (
                  <button 
                    onClick={() => onUpdateStatus(order.id, OrderStatus.READY)}
                    className="w-full bg-green-500 text-white py-4 sm:py-8 rounded-2xl sm:rounded-[2.5rem] text-lg sm:text-3xl font-black shadow-lg hover:bg-green-600 transition-all active:scale-95 uppercase tracking-tight"
                  >
                    {t.orderReady}
                  </button>
                )}
              </div>
            </div>
          ))}

          {activeOrders.length === 0 && (
            <div className="flex-1 flex flex-col items-center justify-center theme-surface border-4 border-dashed theme-border rounded-[3.5rem] mx-auto min-w-[320px] shadow-inner">
              <i className="fas fa-check-double text-9xl theme-text-muted mb-10 opacity-20"></i>
              <h3 className="text-4xl font-black theme-text-muted opacity-40 uppercase tracking-[0.2em]">{t.noOrders}</h3>
              <p className="text-[14px] theme-text-muted font-black mt-4 uppercase tracking-widest">Kitchen is currently clean</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default KitchenDisplay;
