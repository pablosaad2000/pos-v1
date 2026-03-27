
import { Order, RestaurantSettings } from '../types';

export class PrinterService {
  static generateReceiptData(order: Order, settings: RestaurantSettings, isOpenDrawer = false): string {
    // This is a simplified version. In a real app, you'd use a library like 'esc-pos-encoder'
    // or manually construct the ESC/POS byte array.
    // For the web version, we'll return a formatted string or a base64 encoded byte array.
    
    if (isOpenDrawer) {
      // ESC/POS command for opening drawer: ESC p m t1 t2
      // Hex: 1B 70 00 19 FA
      return 'OPEN_DRAWER';
    }

    const lang = settings.nameAr ? 'ar' : 'en';
    const name = lang === 'ar' ? settings.nameAr : settings.nameEn;
    
    let receipt = `\x1B\x40`; // Initialize
    receipt += `\x1B\x61\x01`; // Center align
    receipt += `\x1B\x21\x30${name}\x1B\x21\x00\n`; // Double height/width name
    receipt += `${settings.addressAr || ''}\n`;
    receipt += `${settings.phone || ''}\n`;
    receipt += `--------------------------------\n`;
    receipt += `Order: #${order.id}\n`;
    receipt += `Table: ${order.tableNumber}\n`;
    receipt += `Date: ${new Date(order.createdAt).toLocaleString()}\n`;
    receipt += `--------------------------------\n`;
    
    order.items.forEach(item => {
      const line = `${item.quantity}x ${item.name}`;
      const price = (item.price * item.quantity).toFixed(2);
      receipt += `${line.padEnd(22)}${price.padStart(10)}\n`;
    });
    
    receipt += `--------------------------------\n`;
    receipt += `\x1B\x21\x10TOTAL: ${order.total.toFixed(2)}\x1B\x21\x00\n`;
    receipt += `--------------------------------\n`;
    receipt += `\n${settings.receiptFooterAr || 'Thank you!'}\n\n\n\n\x1D\x56\x41`; // Cut paper
    
    return receipt;
  }

  static async print(data: string, config: { ip: string; port: number; connectionType: 'NETWORK' | 'USB' | 'BLUETOOTH' }) {
    console.log(`Printing to ${config.connectionType} at ${config.ip}:${config.port}`);
    
    if (config.connectionType === 'NETWORK') {
      // In a real web environment, you can't directly open a TCP socket to a printer.
      // You'd typically use a local print server/bridge.
      // For this demo/implementation, we'll simulate the call or use a known bridge pattern.
      
      try {
        // Example: Sending to a local print bridge
        const response = await fetch(`http://localhost:3001/print`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ip: config.ip,
            port: config.port,
            data: btoa(data) // Send as base64
          })
        });
        
        if (!response.ok) throw new Error('Print bridge error');
      } catch (e) {
        console.warn('Direct network printing failed, falling back to window.print() simulation');
        // Fallback for demo purposes if no bridge is found
        this.fallbackPrint(data);
      }
    } else if (config.connectionType === 'USB') {
      // WebUSB implementation would go here
      console.log('USB Printing not implemented in this environment');
    } else {
      console.log('Bluetooth Printing not implemented in this environment');
    }
  }

  private static fallbackPrint(data: string) {
    const win = window.open('', '_blank');
    if (win) {
      win.document.write(`<pre>${data}</pre>`);
      win.document.close();
      win.print();
      win.close();
    }
  }
}
