import { Order } from '../types';

export const getOrders = (): Order[] => {
  const orders = JSON.parse(localStorage.getItem("qb_orders") || "[]");
  console.log("[DEBUG] Cashier/App reading orders:", orders);
  return orders;
};

export const saveOrders = (orders: Order[]) => {
  console.log("[DEBUG] Saving orders to localStorage:", orders);
  const value = JSON.stringify(orders);
  localStorage.setItem("qb_orders", value);
  window.dispatchEvent(new Event("ordersUpdated"));
  
  // Broadcast to other tabs
  const qbChannel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('qb_sync') : null;
  qbChannel?.postMessage({ key: 'qb_orders', value });
  qbChannel?.close();
};

export const addOrderToStorage = (order: Order) => {
  console.log("[DEBUG] Adding new order to storage:", order);
  const orders = getOrders();
  // Check for duplicates just in case
  if (orders.some(o => o.id === order.id)) {
    console.warn("[DEBUG] Duplicate order ID detected, skipping:", order.id);
    return;
  }
  const updatedOrders = [order, ...orders];
  saveOrders(updatedOrders);
};
