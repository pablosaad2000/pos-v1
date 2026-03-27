
import React, { useMemo, useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Order, OrderStatus, Language, Category, Product, RestaurantSettings, PromoCode, WorkingHours, UserRole, UserAccount } from '../../types';
import { translations } from '../../translations';
import { getOrders } from '../../utils/orders';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { 
  LayoutDashboard, Utensils, Layers, Tag, Settings, Database, Terminal, 
  Plus, Search, Edit2, Trash2, Download, Upload, AlertCircle, 
  TrendingUp, Users, DollarSign, ShoppingBag, ChevronRight, Save, X,
  Clock, MapPin, Phone, Mail, Globe, Lock, UserPlus, CheckCircle2,
  Palette, Image, Menu as MenuIcon, BarChart3, PieChart, Activity, QrCode,
  Printer, Wifi
} from 'lucide-react';

interface AdminPanelProps {
  orders: Order[];
  products: Product[];
  categories: Category[];
  settings: RestaurantSettings;
  promoCodes: PromoCode[];
  lang: Language;
  onUpdateSettings: (s: RestaurantSettings) => void;
  onAddProduct: (product: Product) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (id: string) => void;
  onAddCategory: (en: string, ar: string, img?: string) => void;
  onUpdateCategory: (id: string, en: string, ar: string, img?: string) => void;
  onDeleteCategory: (id: string) => void;
  onAddPromo: (promo: PromoCode) => void;
  onDeletePromo: (code: string) => void;
  onClearData: () => void;
  onImportDB: (json: string) => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ 
  orders, products, categories, settings, promoCodes, lang, 
  onUpdateSettings, onAddProduct, onUpdateProduct, onDeleteProduct, onAddCategory, onUpdateCategory, onDeleteCategory, 
  onAddPromo, onDeletePromo, onClearData, onImportDB
}) => {
  const [activeTab, setActiveTab] = useState<'DASHBOARD' | 'MENU' | 'CATEGORIES' | 'PROMOS' | 'SETTINGS' | 'DATABASE' | 'STAFF' | 'TABLES'>('DASHBOARD');

  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isPromoModalOpen, setIsPromoModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [tableCount, setTableCount] = useState(10);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [productForm, setProductForm] = useState({ 
    nameEn: '', nameAr: '', 
    price: '', stock: '50', 
    descriptionEn: '', descriptionAr: '', 
    categoryId: '', image: '',
    isAvailable: true,
    options: [] as { id: string; nameEn: string; nameAr: string; price: number; }[]
  });

  const [categoryForm, setCategoryForm] = useState({
    nameEn: '', nameAr: '', image: ''
  });

  const [promoForm, setPromoForm] = useState({
    code: '',
    discountPercentage: '',
    isActive: true,
    expiryDate: '',
    minOrderValue: ''
  });

  const [accountForm, setAccountForm] = useState({
    fullName: '',
    username: '',
    password: '',
    role: UserRole.CASHIER
  });

  const t = translations[lang];

  const chartData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toLocaleDateString();
    }).reverse();

    return last7Days.map(day => ({
      name: day,
      sales: orders
        .filter(o => o.paymentStatus === 'PAID' && new Date(o.createdAt).toLocaleDateString() === day)
        .reduce((s, o) => s + o.total, 0)
    }));
  }, [orders]);

  const stats = useMemo(() => {
    const paid = orders.filter(o => o.paymentStatus === 'PAID');
    const revenue = paid.reduce((s, o) => s + o.total, 0);
    return { revenue, count: paid.length };
  }, [orders]);

  const handleEditProduct = (p: Product) => {
    setEditingProduct(p);
    setProductForm({
      nameEn: p.nameEn,
      nameAr: p.nameAr,
      price: p.price.toString(),
      stock: p.stock.toString(),
      descriptionEn: p.descriptionEn,
      descriptionAr: p.descriptionAr,
      categoryId: p.categoryId,
      image: p.image,
      isAvailable: p.isAvailable,
      options: p.options || []
    });
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const p: Product = {
      id: editingProduct?.id || 'p' + Date.now(),
      nameEn: productForm.nameEn,
      nameAr: productForm.nameAr,
      price: parseFloat(productForm.price) || 0,
      descriptionEn: productForm.descriptionEn,
      descriptionAr: productForm.descriptionAr,
      categoryId: productForm.categoryId || categories[0]?.id || '',
      image: productForm.image,
      stock: parseInt(productForm.stock) || 0,
      isAvailable: productForm.isAvailable,
      options: productForm.options
    };
    editingProduct ? onUpdateProduct(p) : onAddProduct(p);
    setIsProductModalOpen(false);
  };

  const handleEditCategory = (cat: Category) => {
    setEditingCategory(cat);
    setCategoryForm({
      nameEn: cat.nameEn,
      nameAr: cat.nameAr,
      image: cat.image || ''
    });
    setIsCategoryModalOpen(true);
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCategory) {
      onUpdateCategory(editingCategory.id, categoryForm.nameEn, categoryForm.nameAr, categoryForm.image);
    } else {
      onAddCategory(categoryForm.nameEn, categoryForm.nameAr, categoryForm.image);
    }
    setIsCategoryModalOpen(false);
  };

  const handleSavePromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoForm.code || !promoForm.discountPercentage) return;
    
    onAddPromo({
      code: promoForm.code.toUpperCase(),
      discountPercentage: parseInt(promoForm.discountPercentage),
      isActive: promoForm.isActive,
      expiryDate: promoForm.expiryDate || undefined,
      minOrderValue: promoForm.minOrderValue ? parseFloat(promoForm.minOrderValue) : undefined
    });
    setIsPromoModalOpen(false);
    setPromoForm({ code: '', discountPercentage: '', isActive: true, expiryDate: '', minOrderValue: '' });
  };

  const handleAddAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountForm.username || !accountForm.password || !accountForm.fullName) return;
    const newAccount: UserAccount = { id: Date.now().toString(), ...accountForm };
    onUpdateSettings({ ...settings, accounts: [...settings.accounts, newAccount] });
    setAccountForm({ fullName: '', username: '', password: '', role: UserRole.CASHIER });
  };

  const handleDeleteAccount = (id: string) => {
    if (settings.accounts.length <= 1) {
      alert(lang === 'ar' ? 'يجب بقاء حساب مسؤول واحد على الأقل' : 'At least one Admin account must remain');
      return;
    }
    onUpdateSettings({ ...settings, accounts: settings.accounts.filter(a => a.id !== id) });
  };

  const exportDB = () => {
    const data = { products, categories, settings, orders, promos: promoCodes };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quickbite_db_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  const importDB = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => onImportDB(ev.target?.result as string);
      reader.readAsText(file);
    }
  };

  return (
    <>
      <div className="flex h-screen theme-bg overflow-hidden font-sans selection:bg-primary/10">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex flex-col w-72 theme-surface theme-text-muted border-r theme-border shrink-0">
        <div className="p-8">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
              <img src={settings.logo} className="w-7 h-7 object-contain brightness-0 invert" alt="Logo" />
            </div>
            <div>
              <h1 className="text-lg font-bold theme-text tracking-tight leading-none">QuickBite</h1>
              <p className="text-[10px] font-bold theme-text-muted uppercase tracking-widest mt-1">Admin Control</p>
            </div>
          </div>

          <nav className="space-y-1">
            {[
              { id: 'DASHBOARD', label: lang === 'ar' ? 'التحليلات' : 'Analytics', icon: LayoutDashboard },
              { id: 'MENU', label: lang === 'ar' ? 'الأصناف' : 'Menu Items', icon: Utensils },
              { id: 'CATEGORIES', label: lang === 'ar' ? 'الأقسام' : 'Categories', icon: Layers },
              { id: 'TABLES', label: lang === 'ar' ? 'الطاولات' : 'Live Tables', icon: QrCode },
              { id: 'PROMOS', label: lang === 'ar' ? 'العروض' : 'Promotions', icon: Tag },
              { id: 'SETTINGS', label: lang === 'ar' ? 'الإعدادات' : 'Settings', icon: Settings },
              { id: 'DATABASE', label: lang === 'ar' ? 'قاعدة البيانات' : 'Database', icon: Database },
              { id: 'STAFF', label: lang === 'ar' ? 'الموظفين' : 'Staff Management', icon: Users },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  activeTab === item.id 
                    ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                    : 'hover:theme-bg hover:theme-text'
                }`}
              >
                <item.icon size={18} className={activeTab === item.id ? 'text-white' : 'theme-text-muted'} />
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-auto p-8 border-t theme-border">
          <div className="flex items-center gap-3 p-4 theme-bg rounded-2xl border theme-border">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold">
              {settings.accounts[0]?.fullName.charAt(0)}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold theme-text truncate">{settings.accounts[0]?.fullName}</p>
              <p className="text-[10px] theme-text-muted font-medium uppercase tracking-wider">Administrator</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile Header */}
        <header className="lg:hidden flex items-center justify-between p-4 theme-surface border-b theme-border shrink-0">
          <div className="flex items-center gap-2">
            <img src={settings.logo} className="w-8 h-8 rounded-lg" alt="Logo" />
            <span className="font-bold theme-text">QuickBite</span>
          </div>
          <div className="flex gap-2">
            <select 
              value={activeTab} 
              onChange={(e) => setActiveTab(e.target.value as any)}
              className="theme-bg border-none rounded-lg px-3 py-2 text-xs font-bold theme-text-muted outline-none"
            >
              <option value="DASHBOARD">{lang === 'ar' ? 'التحليلات' : 'Analytics'}</option>
              <option value="MENU">{lang === 'ar' ? 'الأصناف' : 'Menu'}</option>
              <option value="CATEGORIES">{lang === 'ar' ? 'الأقسام' : 'Categories'}</option>
              <option value="TABLES">{lang === 'ar' ? 'الطاولات' : 'Tables'}</option>
              <option value="PROMOS">{lang === 'ar' ? 'العروض' : 'Promos'}</option>
              <option value="SETTINGS">{lang === 'ar' ? 'الإعدادات' : 'Settings'}</option>
              <option value="DATABASE">{lang === 'ar' ? 'قاعدة البيانات' : 'Database'}</option>
              <option value="STAFF">{lang === 'ar' ? 'الموظفين' : 'Staff'}</option>
            </select>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-10 no-scrollbar">
          <div className="max-w-6xl mx-auto space-y-8">
            <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-3xl font-extrabold theme-text tracking-tight">
                  {activeTab === 'DASHBOARD' ? (lang === 'ar' ? 'نظرة عامة' : 'Dashboard Overview') : 
                   activeTab === 'MENU' ? (lang === 'ar' ? 'إدارة المنيو' : 'Menu Management') : 
                   activeTab === 'CATEGORIES' ? (lang === 'ar' ? 'الأقسام' : 'Categories') :
                   activeTab === 'TABLES' ? (lang === 'ar' ? 'إدارة الطاولات' : 'Table Management') :
                   activeTab === 'PROMOS' ? (lang === 'ar' ? 'العروض الترويجية' : 'Promotions') :
                   activeTab === 'DATABASE' ? (lang === 'ar' ? 'البيانات' : 'Data Management') :
                   activeTab === 'STAFF' ? (lang === 'ar' ? 'إدارة الموظفين' : 'Staff Management') :
                   (lang === 'ar' ? 'الإعدادات العامة' : 'General Settings')}
                </h2>
                <p className="theme-text-muted text-sm font-medium mt-1">
                  {activeTab === 'DASHBOARD' ? 'Track your restaurant performance and sales.' : 
                   activeTab === 'MENU' ? 'Add, edit, and organize your food items.' :
                   activeTab === 'TABLES' ? 'Monitor live table status and manage orders.' :
                   activeTab === 'STAFF' ? 'Manage your restaurant staff and permissions.' :
                   'Manage your restaurant configuration and data.'}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-4 py-2 theme-surface rounded-xl border theme-border shadow-sm">
                  <div className={`w-2 h-2 rounded-full ${settings.isOpen ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
                  <span className="text-xs font-bold theme-text-muted uppercase tracking-wider">
                    {settings.isOpen ? (lang === 'ar' ? 'مفتوح' : 'Live') : (lang === 'ar' ? 'مغلق' : 'Closed')}
                  </span>
                </div>
                <button 
                  onClick={() => onUpdateSettings({...settings, isOpen: !settings.isOpen})}
                  className={`px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                    settings.isOpen 
                      ? 'bg-red-500/10 text-red-500 hover:bg-red-500/20' 
                      : 'bg-green-500/10 text-green-500 hover:bg-green-500/20'
                  }`}
                >
                  {settings.isOpen ? (lang === 'ar' ? 'إغلاق الآن' : 'Close Shop') : (lang === 'ar' ? 'فتح الآن' : 'Open Shop')}
                </button>
              </div>
            </header>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {activeTab === 'DASHBOARD' && (
                  <div className="space-y-8">
                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      {[
                        { label: 'Total Revenue', value: `${stats.revenue.toLocaleString()} ${settings.currencyAr}`, icon: DollarSign, color: 'text-blue-500', bg: 'bg-blue-500/10' },
                        { label: 'Total Orders', value: stats.count, icon: ShoppingBag, color: 'text-purple-500', bg: 'bg-purple-500/10' },
                        { label: 'Active Items', value: products.length, icon: Utensils, color: 'text-orange-500', bg: 'bg-orange-500/10' },
                        { label: 'Staff Members', value: settings.accounts.length, icon: Users, color: 'text-green-500', bg: 'bg-green-500/10' },
                      ].map((stat, i) => (
                        <div key={i} className="theme-surface p-6 rounded-3xl border theme-border shadow-sm hover:shadow-md transition-shadow">
                          <div className={`w-12 h-12 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center mb-4`}>
                            <stat.icon size={24} />
                          </div>
                          <p className="text-xs font-bold theme-text-muted uppercase tracking-widest">{stat.label}</p>
                          <h3 className="text-2xl font-black theme-text mt-1 tracking-tight">{stat.value}</h3>
                        </div>
                      ))}
                    </div>

                    {/* Charts Section */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                      <div className="lg:col-span-2 theme-surface p-8 rounded-[2.5rem] border theme-border shadow-sm">
                        <div className="flex items-center justify-between mb-8">
                          <h4 className="text-lg font-bold theme-text flex items-center gap-2">
                            <TrendingUp size={20} className="text-primary" />
                            Revenue Trends
                          </h4>
                          <select className="theme-bg border-none rounded-lg px-3 py-1.5 text-[10px] font-bold theme-text-muted outline-none">
                            <option>Last 7 Days</option>
                            <option>Last 30 Days</option>
                          </select>
                        </div>
                        <div className="h-80 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData}>
                              <defs>
                                <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor={settings.primaryColor} stopOpacity={0.1}/>
                                  <stop offset="95%" stopColor={settings.primaryColor} stopOpacity={0}/>
                                </linearGradient>
                              </defs>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                              <XAxis 
                                dataKey="name" 
                                axisLine={false} 
                                tickLine={false} 
                                tick={{fontSize: 10, fontWeight: 600, fill: 'var(--foreground)'}} 
                                dy={10}
                              />
                              <YAxis 
                                axisLine={false} 
                                tickLine={false} 
                                tick={{fontSize: 10, fontWeight: 600, fill: 'var(--foreground)'}} 
                              />
                              <Tooltip 
                                contentStyle={{backgroundColor: 'var(--card)', borderRadius: '16px', border: '1px solid var(--border)', boxShadow: '0 10px 25px rgba(0,0,0,0.05)', fontSize: '12px', fontWeight: 'bold', color: 'var(--foreground)'}} 
                              />
                              <Area 
                                type="monotone" 
                                dataKey="sales" 
                                stroke={settings.primaryColor} 
                                strokeWidth={3} 
                                fillOpacity={1} 
                                fill="url(#colorSales)" 
                                animationDuration={1500}
                              />
                            </AreaChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      <div className="theme-surface p-8 rounded-[2.5rem] border theme-border shadow-sm">
                        <h4 className="text-lg font-bold theme-text mb-8 flex items-center gap-2">
                          <Activity size={20} className="text-primary" />
                          Quick Actions
                        </h4>
                        <div className="space-y-4">
                          <button 
                            onClick={() => setActiveTab('MENU')}
                            className="w-full flex items-center justify-between p-4 theme-bg rounded-2xl border theme-border hover:bg-primary/5 transition-colors group"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 theme-surface rounded-xl flex items-center justify-center theme-text shadow-sm">
                                <Plus size={18} />
                              </div>
                              <span className="text-sm font-bold theme-text">Add New Product</span>
                            </div>
                            <ChevronRight size={16} className="theme-text-muted group-hover:translate-x-1 transition-transform" />
                          </button>
                          
                          <button 
                            onClick={() => setActiveTab('PROMOS')}
                            className="w-full flex items-center justify-between p-4 theme-bg rounded-2xl border theme-border hover:bg-primary/5 transition-colors group"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 theme-surface rounded-xl flex items-center justify-center theme-text shadow-sm">
                                <Tag size={18} />
                              </div>
                              <span className="text-sm font-bold theme-text">Create Promotion</span>
                            </div>
                            <ChevronRight size={16} className="theme-text-muted group-hover:translate-x-1 transition-transform" />
                          </button>

                          <button 
                            onClick={() => setActiveTab('DATABASE')}
                            className="w-full flex items-center justify-between p-4 theme-bg rounded-2xl border theme-border hover:bg-primary/5 transition-colors group"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 theme-surface rounded-xl flex items-center justify-center theme-text shadow-sm">
                                <Download size={18} />
                              </div>
                              <span className="text-sm font-bold theme-text">Backup Data</span>
                            </div>
                            <ChevronRight size={16} className="theme-text-muted group-hover:translate-x-1 transition-transform" />
                          </button>

                          <div className="mt-8 p-6 bg-primary/5 rounded-[2rem] border border-primary/10">
                            <p className="text-[10px] font-black text-primary uppercase tracking-widest mb-2">System Status</p>
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold theme-text-muted">Database Engine</span>
                              <span className="text-[10px] font-black text-green-500 bg-green-500/10 px-2 py-0.5 rounded-full">OPTIMIZED</span>
                            </div>
                            <div className="flex items-center justify-between mt-2">
                              <span className="text-xs font-bold theme-text-muted">API Response</span>
                              <span className="text-[10px] font-black text-green-500 bg-green-500/10 px-2 py-0.5 rounded-full">24ms</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

        {activeTab === 'DATABASE' && (
          <div className="max-w-4xl mx-auto">
            <div className="theme-surface p-12 rounded-[3rem] border theme-border shadow-sm text-center">
              <div className="w-24 h-24 bg-blue-500/10 text-blue-500 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-inner">
                <Database size={48} />
              </div>
              <h3 className="text-3xl font-extrabold theme-text tracking-tight mb-4">
                {lang === 'ar' ? 'إدارة البيانات' : 'Data Management'}
              </h3>
              <p className="theme-text-muted font-medium mb-12 max-w-md mx-auto">
                {lang === 'ar' 
                  ? 'قم بتصدير نسخة احتياطية من بياناتك أو استعادة بيانات سابقة من ملف JSON.' 
                  : 'Export a backup of your data or restore previous data from a JSON file.'}
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <button 
                  onClick={exportDB}
                  className="group flex flex-col items-center gap-4 p-8 theme-bg rounded-[2.5rem] border theme-border hover:bg-primary/5 transition-all"
                >
                  <div className="w-14 h-14 theme-surface rounded-2xl flex items-center justify-center theme-text shadow-sm group-hover:scale-110 transition-transform">
                    <Download size={24} />
                  </div>
                  <span className="text-xs font-bold theme-text uppercase tracking-widest">
                    {lang === 'ar' ? 'تصدير البيانات' : 'Export Backup'}
                  </span>
                </button>
                
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="group flex flex-col items-center gap-4 p-8 theme-bg rounded-[2.5rem] border theme-border hover:bg-primary/5 transition-all"
                >
                  <div className="w-14 h-14 theme-surface rounded-2xl flex items-center justify-center theme-text shadow-sm group-hover:scale-110 transition-transform">
                    <Upload size={24} />
                  </div>
                  <span className="text-xs font-bold theme-text uppercase tracking-widest">
                    {lang === 'ar' ? 'استيراد البيانات' : 'Import Restore'}
                  </span>
                </button>
              </div>
              
              <input type="file" ref={fileInputRef} onChange={importDB} accept=".json" className="hidden" />

              <div className="mt-12 pt-12 border-t theme-border">
                <div className="flex items-center justify-center gap-2 text-red-500 mb-4">
                  <AlertCircle size={18} />
                  <h4 className="font-bold uppercase text-xs tracking-widest">Danger Zone</h4>
                </div>
                <p className="theme-text-muted text-[10px] font-bold mb-8 uppercase tracking-wider">
                  {lang === 'ar' 
                    ? 'سيؤدي هذا الإجراء إلى حذف كافة البيانات الحالية نهائياً' 
                    : 'This action will permanently delete all current data'}
                </p>
                <button 
                  onClick={onClearData}
                  className="px-10 py-4 bg-red-500/10 text-red-500 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-red-500/20 transition-colors"
                >
                  {lang === 'ar' ? 'مسح كافة البيانات' : 'Wipe All Data'}
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'STAFF' && (
          <div className="max-w-6xl mx-auto space-y-10">
            {/* Add Staff Form */}
            <div className="theme-surface p-10 lg:p-12 rounded-[3.5rem] border theme-border shadow-sm">
              <div className="flex items-center gap-6 mb-10 pb-8 border-b theme-border">
                <div className="w-16 h-16 theme-elevated theme-text rounded-2xl flex items-center justify-center shadow-lg border theme-border">
                  <UserPlus size={32} />
                </div>
                <div>
                  <h3 className="text-2xl font-extrabold theme-text tracking-tight">
                    {lang === 'ar' ? 'إضافة موظف جديد' : 'Add New Staff Member'}
                  </h3>
                  <p className="text-xs font-bold theme-text-muted uppercase tracking-widest mt-1">Create a new account with specific permissions</p>
                </div>
              </div>

              <form onSubmit={handleAddAccount} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-end">
                <div className="space-y-2">
                  <label className="text-[10px] font-black theme-text-muted uppercase tracking-widest ml-2">{lang === 'ar' ? 'الاسم الكامل' : 'Full Name'}</label>
                  <input 
                    type="text" 
                    value={accountForm.fullName}
                    onChange={(e) => setAccountForm({...accountForm, fullName: e.target.value})}
                    placeholder="e.g. Ahmed Ali"
                    className="w-full theme-bg p-4 rounded-2xl font-bold theme-text outline-none border theme-border focus:border-primary transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black theme-text-muted uppercase tracking-widest ml-2">{lang === 'ar' ? 'اسم المستخدم' : 'Username'}</label>
                  <input 
                    type="text" 
                    value={accountForm.username}
                    onChange={(e) => setAccountForm({...accountForm, username: e.target.value})}
                    placeholder="e.g. ahmed123"
                    className="w-full theme-bg p-4 rounded-2xl font-bold theme-text outline-none border theme-border focus:border-primary transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black theme-text-muted uppercase tracking-widest ml-2">{lang === 'ar' ? 'كلمة المرور' : 'Password'}</label>
                  <input 
                    type="password" 
                    value={accountForm.password}
                    onChange={(e) => setAccountForm({...accountForm, password: e.target.value})}
                    placeholder="••••••••"
                    className="w-full theme-bg p-4 rounded-2xl font-bold theme-text outline-none border theme-border focus:border-primary transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black theme-text-muted uppercase tracking-widest ml-2">{lang === 'ar' ? 'الصلاحية' : 'Role'}</label>
                  <select 
                    value={accountForm.role}
                    onChange={(e) => setAccountForm({...accountForm, role: e.target.value as UserRole})}
                    className="w-full theme-bg p-4 rounded-2xl font-bold theme-text outline-none border theme-border focus:border-primary transition-all appearance-none"
                  >
                    <option value={UserRole.ADMIN}>{lang === 'ar' ? 'مسؤول' : 'Admin'}</option>
                    <option value={UserRole.CASHIER}>{lang === 'ar' ? 'كاشير' : 'Cashier'}</option>
                    <option value={UserRole.KITCHEN}>{lang === 'ar' ? 'مطبخ' : 'Kitchen'}</option>
                  </select>
                </div>
                <div className="lg:col-span-4 mt-4">
                  <button 
                    type="submit"
                    className="w-full bg-primary text-white py-5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-primary/20 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-3"
                  >
                    <Plus size={20} />
                    {lang === 'ar' ? 'إنشاء الحساب' : 'Create Account'}
                  </button>
                </div>
              </form>
            </div>

            {/* Staff List */}
            <div className="theme-surface p-10 lg:p-12 rounded-[3.5rem] border theme-border shadow-sm">
              <div className="flex items-center justify-between mb-10 pb-8 border-b theme-border">
                <div>
                  <h3 className="text-2xl font-extrabold theme-text tracking-tight">
                    {lang === 'ar' ? 'الموظفين الحاليين' : 'Current Staff Members'}
                  </h3>
                  <p className="text-xs font-bold theme-text-muted uppercase tracking-widest mt-1">Manage active accounts and permissions</p>
                </div>
                <div className="bg-primary/10 text-primary px-5 py-2 rounded-full font-black text-[10px] uppercase tracking-widest">
                  {settings.accounts.length} {lang === 'ar' ? 'موظفين' : 'Members'}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {settings.accounts.map((acc) => (
                  <div key={acc.id} className="group theme-bg p-6 rounded-[2.5rem] border theme-border hover:theme-surface hover:border-primary/30 transition-all duration-300">
                    <div className="flex items-center gap-5 mb-6">
                      <div className="w-14 h-14 bg-primary/10 text-primary rounded-2xl flex items-center justify-center font-black text-xl shadow-inner">
                        {acc.fullName.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold theme-text text-lg truncate leading-tight">{acc.fullName}</h4>
                        <p className="text-[10px] font-bold theme-text-muted uppercase tracking-widest mt-1">@{acc.username}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-6 border-t theme-border">
                      <div className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${
                        acc.role === UserRole.ADMIN ? 'bg-red-500/10 text-red-500' :
                        acc.role === UserRole.CASHIER ? 'bg-blue-500/10 text-blue-500' :
                        'bg-orange-500/10 text-orange-500'
                      }`}>
                        {acc.role}
                      </div>
                      <button 
                        onClick={() => handleDeleteAccount(acc.id)}
                        className="w-10 h-10 theme-surface theme-text-muted rounded-xl flex items-center justify-center hover:bg-red-500 hover:text-white transition-all border theme-border hover:border-red-500"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Keeping other tabs for functionality consistency */}
        {activeTab === 'MENU' && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 theme-surface p-8 rounded-[2.5rem] border theme-border shadow-sm">
              <div>
                <h3 className="text-xl font-extrabold theme-text tracking-tight">{lang === 'ar' ? 'إدارة المنيو' : 'Menu Items'}</h3>
                <p className="text-xs font-bold theme-text-muted uppercase tracking-widest mt-1">{products.length} Products in catalog</p>
              </div>
              <button 
                onClick={() => { 
                  setEditingProduct(null); 
                  setProductForm({
                    nameEn:'', nameAr:'', price:'', stock: '50', 
                    descriptionEn:'', descriptionAr:'', categoryId:categories[0]?.id||'', image:'', 
                    isAvailable: true, options: [] 
                  }); 
                  setIsProductModalOpen(true); 
                }}
                className="flex items-center gap-2 bg-primary text-white px-8 py-4 rounded-2xl font-bold text-xs uppercase tracking-widest shadow-lg shadow-primary/20 hover:scale-[1.02] transition-transform"
              >
                <Plus size={18} />
                {lang === 'ar' ? 'إضافة صنف جديد' : 'Add New Item'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {products.map(p => (
                <div key={p.id} className="group theme-surface p-5 rounded-[2.5rem] border theme-border shadow-sm hover:shadow-xl hover:border-primary/30 transition-all duration-300 flex items-center gap-5 relative overflow-hidden">
                  <div className="relative shrink-0">
                    <div className="w-24 h-24 rounded-2xl overflow-hidden border theme-border shadow-inner">
                      <img src={p.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={p.nameEn} />
                    </div>
                    {!p.isAvailable && (
                      <div className="absolute inset-0 bg-black/60 rounded-2xl flex items-center justify-center backdrop-blur-[2px]">
                        <span className="text-[8px] font-black text-white uppercase tracking-widest">Unavailable</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold theme-text text-lg truncate leading-tight">{lang === 'ar' ? p.nameAr : p.nameEn}</h4>
                    <p className="text-[10px] font-bold theme-text-muted uppercase tracking-widest mt-1">
                      {categories.find(c => c.id === p.categoryId)?.nameEn || 'No Category'}
                    </p>
                    <div className="flex items-center gap-3 mt-3">
                       <span className="text-xs font-black text-primary bg-primary/5 px-3 py-1 rounded-full border border-primary/10">
                         {(p.price || 0).toFixed(2)} {settings.currencyAr}
                       </span>
                       <span className={`text-[9px] font-black uppercase px-2 py-1 rounded-full ${p.stock < 10 ? 'bg-red-500/10 text-red-500' : 'theme-bg theme-text-muted'}`}>
                         Stock: {p.stock}
                       </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 translate-x-16 group-hover:translate-x-0 transition-transform duration-300">
                    <button 
                      onClick={() => handleEditProduct(p)} 
                      className="p-3 theme-bg theme-text-muted rounded-xl hover:bg-primary hover:text-white transition-all shadow-sm border theme-border"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button 
                      onClick={() => onDeleteProduct(p.id)} 
                      className="p-3 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all shadow-sm border border-red-500/20"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'CATEGORIES' && (
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="theme-surface p-10 rounded-[3rem] border theme-border shadow-sm">
              <div className="flex justify-between items-center mb-10">
                <div>
                  <h3 className="text-xl font-extrabold theme-text tracking-tight">{lang === 'ar' ? 'الأقسام' : 'Categories'}</h3>
                  <p className="text-xs font-bold theme-text-muted uppercase tracking-widest mt-1">Manage your menu structure</p>
                </div>
                <button 
                  onClick={() => { 
                    setEditingCategory(null);
                    setCategoryForm({ nameEn: '', nameAr: '', image: '' });
                    setIsCategoryModalOpen(true);
                  }}
                  className="flex items-center gap-2 bg-primary text-white px-8 py-3 rounded-2xl font-bold text-xs uppercase tracking-widest hover:scale-[1.02] transition-transform shadow-lg shadow-primary/20"
                >
                  <Plus size={18} />
                  {lang === 'ar' ? 'قسم جديد' : 'New Category'}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {categories.map(cat => (
                  <div key={cat.id} className="group flex justify-between items-center theme-bg p-6 rounded-[2.5rem] border theme-border hover:theme-surface hover:border-primary/30 hover:shadow-xl transition-all duration-300">
                    <div className="flex items-center gap-6">
                      <div className="w-16 h-16 theme-surface rounded-2xl flex items-center justify-center shadow-sm border theme-border group-hover:scale-110 transition-transform">
                        <img src={cat.image || 'https://cdn-icons-png.flaticon.com/512/3075/3075977.png'} className="w-10 h-10 object-contain" alt={cat.nameEn} />
                      </div>
                      <div>
                        <span className="text-lg font-bold theme-text">{lang === 'ar' ? cat.nameAr : cat.nameEn}</span>
                        <p className="text-[10px] font-bold theme-text-muted uppercase tracking-widest mt-1">{cat.nameEn} / {cat.nameAr}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleEditCategory(cat)} 
                        className="w-12 h-12 theme-surface rounded-2xl flex items-center justify-center theme-text shadow-sm hover:bg-primary hover:text-white transition-all border theme-border"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button 
                        onClick={() => onDeleteCategory(cat.id)} 
                        className="w-12 h-12 bg-red-500/10 text-red-500 rounded-2xl flex items-center justify-center hover:bg-red-500 hover:text-white transition-all border border-red-500/20"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'PROMOS' && (
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="theme-surface p-10 rounded-[3rem] border theme-border shadow-sm">
              <div className="flex justify-between items-center mb-10">
                <div>
                  <h3 className="text-xl font-extrabold theme-text tracking-tight">{lang === 'ar' ? 'العروض الترويجية' : 'Promotions'}</h3>
                  <p className="text-xs font-bold theme-text-muted uppercase tracking-widest mt-1">Manage discount codes and offers</p>
                </div>
                <button 
                  onClick={() => {
                    setPromoForm({ code: '', discountPercentage: '', isActive: true, expiryDate: '', minOrderValue: '' });
                    setIsPromoModalOpen(true);
                  }}
                  className="flex items-center gap-2 bg-primary text-white px-8 py-3 rounded-2xl font-bold text-xs uppercase tracking-widest hover:scale-[1.02] transition-transform shadow-lg shadow-primary/20"
                >
                  <Plus size={18} />
                  {lang === 'ar' ? 'كود جديد' : 'New Promo'}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {promoCodes.map(promo => (
                  <div key={promo.code} className="group flex justify-between items-center theme-bg p-6 rounded-[2.5rem] border theme-border hover:theme-surface hover:border-primary/30 hover:shadow-xl transition-all duration-300">
                    <div className="flex items-center gap-6">
                      <div className="w-16 h-16 theme-surface rounded-2xl flex items-center justify-center shadow-sm border theme-border text-primary">
                        <Tag size={24} />
                      </div>
                      <div>
                        <span className="text-lg font-bold theme-text">{promo.code}</span>
                        <div className="flex flex-wrap gap-2 mt-1">
                          <p className="text-[10px] font-bold theme-text-muted uppercase tracking-widest">Discount: {promo.discountPercentage}%</p>
                          {promo.minOrderValue && (
                            <p className="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Min: {promo.minOrderValue}</p>
                          )}
                          {promo.expiryDate && (
                            <p className="text-[10px] font-bold text-orange-500 uppercase tracking-widest">Expires: {new Date(promo.expiryDate).toLocaleDateString()}</p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${promo.isActive ? 'bg-green-500/10 text-green-500' : 'theme-bg theme-text-muted'}`}>
                        {promo.isActive ? 'Active' : 'Inactive'}
                      </div>
                      <button 
                        onClick={() => onDeletePromo(promo.code)} 
                        className="w-12 h-12 bg-red-500/10 text-red-500 rounded-2xl flex items-center justify-center hover:bg-red-500 hover:text-white transition-all border border-red-500/20"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))}
                {promoCodes.length === 0 && (
                  <div className="text-center py-20 theme-bg rounded-[2.5rem] border border-dashed theme-border">
                    <Tag size={48} className="mx-auto theme-text-muted mb-4" />
                    <p className="theme-text-muted font-bold uppercase text-xs tracking-widest">No active promotions</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'TABLES' && (
          <div className="max-w-6xl mx-auto space-y-10">
            {/* Table Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {[
                { 
                  label: lang === 'ar' ? 'إجمالي الطاولات' : 'Total Tables', 
                  value: tableCount, 
                  icon: Layers, 
                  color: 'text-blue-500', 
                  bg: 'bg-blue-500/10' 
                },
                { 
                  label: lang === 'ar' ? 'طاولات مشغولة' : 'Occupied Tables', 
                  value: Array.from({ length: tableCount }).filter((_, i) => 
                    orders.some(o => o.tableNumber === (i + 1).toString() && o.status !== OrderStatus.COMPLETED && o.status !== OrderStatus.CANCELLED)
                  ).length, 
                  icon: Activity, 
                  color: 'text-orange-500', 
                  bg: 'bg-orange-500/10' 
                },
                { 
                  label: lang === 'ar' ? 'طاولات متاحة' : 'Available Tables', 
                  value: tableCount - Array.from({ length: tableCount }).filter((_, i) => 
                    orders.some(o => o.tableNumber === (i + 1).toString() && o.status !== OrderStatus.COMPLETED && o.status !== OrderStatus.CANCELLED)
                  ).length, 
                  icon: CheckCircle2, 
                  color: 'text-green-500', 
                  bg: 'bg-green-500/10' 
                },
              ].map((stat, i) => (
                <div key={i} className="theme-surface p-6 rounded-3xl border theme-border shadow-sm">
                  <div className={`w-10 h-10 ${stat.bg} ${stat.color} rounded-xl flex items-center justify-center mb-4`}>
                    <stat.icon size={20} />
                  </div>
                  <p className="text-[10px] font-black theme-text-muted uppercase tracking-widest">{stat.label}</p>
                  <h3 className="text-2xl font-black theme-text mt-1 tracking-tight">{stat.value}</h3>
                </div>
              ))}
            </div>

            <div className="theme-surface p-10 lg:p-12 rounded-[3.5rem] border theme-border shadow-sm">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-12 pb-8 border-b theme-border">
                <div>
                  <h3 className="text-2xl font-extrabold theme-text tracking-tight">
                    {lang === 'ar' ? 'حالة الطاولات المباشرة' : 'Live Table Status'}
                  </h3>
                  <p className="text-xs font-bold theme-text-muted uppercase tracking-widest mt-1">Monitor real-time occupancy and orders</p>
                </div>
                <div className="flex items-center gap-4 theme-bg p-3 rounded-2xl border theme-border">
                  <label className="text-[10px] font-black theme-text-muted uppercase tracking-widest ml-2">Total Tables</label>
                  <input 
                    type="number" 
                    value={tableCount} 
                    onChange={(e) => setTableCount(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-20 theme-surface p-3 rounded-xl font-bold theme-text outline-none border theme-border focus:border-primary transition-all text-center"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {Array.from({ length: tableCount }).map((_, i) => {
                  const tableId = (i + 1).toString();
                  const activeOrders = orders.filter(o => o.tableNumber === tableId && o.status !== OrderStatus.COMPLETED && o.status !== OrderStatus.CANCELLED);
                  const isOccupied = activeOrders.length > 0;
                  const totalAmount = activeOrders.reduce((sum, o) => sum + o.total, 0);
                  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(`${window.location.origin}/#table=${tableId}`)}`;

                  return (
                    <div key={tableId} className={`group p-6 rounded-[2.5rem] border transition-all duration-300 flex flex-col ${
                      isOccupied 
                        ? 'theme-surface border-primary/30 shadow-lg shadow-primary/5' 
                        : 'theme-bg border-theme-border hover:theme-surface hover:border-primary/20'
                    }`}>
                      <div className="flex justify-between items-start mb-6">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg shadow-sm ${
                          isOccupied ? 'bg-primary text-white' : 'theme-surface theme-text border theme-border'
                        }`}>
                          {tableId}
                        </div>
                        <div className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                          isOccupied ? 'bg-orange-500/10 text-orange-500' : 'bg-green-500/10 text-green-500'
                        }`}>
                          {isOccupied ? (lang === 'ar' ? 'مشغولة' : 'Occupied') : (lang === 'ar' ? 'متاحة' : 'Available')}
                        </div>
                      </div>

                      {isOccupied ? (
                        <div className="flex-1 space-y-4">
                          <div className="theme-bg p-4 rounded-2xl border theme-border">
                            <p className="text-[9px] font-black theme-text-muted uppercase tracking-widest mb-1">Active Orders</p>
                            <p className="text-sm font-black theme-text">{activeOrders.length} {lang === 'ar' ? 'طلبات' : 'Orders'}</p>
                          </div>
                          <div className="theme-bg p-4 rounded-2xl border theme-border">
                            <p className="text-[9px] font-black theme-text-muted uppercase tracking-widest mb-1">Total Amount</p>
                            <p className="text-lg font-black text-primary">{totalAmount.toLocaleString()} {settings.currencyAr}</p>
                          </div>
                        </div>
                      ) : (
                        <div className="flex-1 flex flex-col items-center justify-center py-8 opacity-30">
                          <Utensils size={32} className="theme-text-muted mb-2" />
                          <p className="text-[10px] font-bold theme-text-muted uppercase tracking-widest">Ready for Guests</p>
                        </div>
                      )}

                      <div className="mt-6 pt-6 border-t theme-border grid grid-cols-2 gap-3">
                        <button 
                          onClick={() => {
                            const link = document.createElement('a');
                            link.href = qrUrl;
                            link.download = `table-${tableId}-qr.png`;
                            link.click();
                          }}
                          className="py-3 theme-bg theme-text-muted rounded-xl font-bold text-[9px] uppercase tracking-widest border theme-border hover:bg-primary hover:text-white hover:border-primary transition-all flex items-center justify-center gap-2"
                        >
                          <QrCode size={12} />
                          QR
                        </button>
                        <button 
                          className="py-3 theme-bg theme-text-muted rounded-xl font-bold text-[9px] uppercase tracking-widest border theme-border hover:theme-surface hover:theme-text transition-all flex items-center justify-center gap-2"
                          onClick={() => {
                            // In a real app, this would open a detailed view of the table's orders
                            alert(`Table ${tableId} details coming soon!`);
                          }}
                        >
                          <Search size={12} />
                          Details
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'SETTINGS' && (
          <div className="space-y-10 pb-20">
            {/* Staff Management */}
            <div className="theme-surface p-10 lg:p-12 rounded-[3.5rem] border theme-border shadow-sm space-y-12">
              <div className="flex justify-between items-center border-b theme-border pb-8">
                <div>
                  <h3 className="text-2xl font-extrabold theme-text tracking-tight">Staff & Security</h3>
                  <p className="text-xs font-bold theme-text-muted uppercase tracking-widest mt-1">Manage team access and roles</p>
                </div>
                <div className="w-14 h-14 theme-elevated theme-text rounded-2xl flex items-center justify-center shadow-xl border theme-border">
                  <Users size={24} />
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
                <form onSubmit={handleAddAccount} className="space-y-6 theme-bg p-8 rounded-[2.5rem] border theme-border">
                  <div className="flex items-center gap-2 mb-4">
                    <UserPlus size={16} className="text-primary" />
                    <h4 className="text-xs font-bold theme-text uppercase tracking-widest">New Account</h4>
                  </div>
                  <div className="space-y-4">
                    <input 
                      type="text" placeholder="Full Name" 
                      value={accountForm.fullName} onChange={e => setAccountForm({...accountForm, fullName: e.target.value})}
                      className="w-full theme-surface p-5 rounded-2xl font-bold theme-text outline-none border theme-border focus:border-primary transition-colors" required 
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <input 
                        type="text" placeholder="Username" 
                        value={accountForm.username} onChange={e => setAccountForm({...accountForm, username: e.target.value})}
                        className="w-full theme-surface p-5 rounded-2xl font-bold theme-text outline-none border theme-border focus:border-primary transition-colors" required 
                      />
                      <input 
                        type="password" placeholder="Password" 
                        value={accountForm.password} onChange={e => setAccountForm({...accountForm, password: e.target.value})}
                        className="w-full theme-surface p-5 rounded-2xl font-bold theme-text outline-none border theme-border focus:border-primary transition-colors" required 
                      />
                    </div>
                    <select 
                      value={accountForm.role} onChange={e => setAccountForm({...accountForm, role: e.target.value as UserRole})}
                      className="w-full theme-surface p-5 rounded-2xl font-bold theme-text outline-none border theme-border focus:border-primary transition-colors appearance-none cursor-pointer"
                    >
                      <option value={UserRole.ADMIN}>Administrator</option>
                      <option value={UserRole.CASHIER}>Cashier / POS</option>
                      <option value={UserRole.KITCHEN}>Kitchen Staff</option>
                    </select>
                    <button type="submit" className="w-full theme-elevated theme-text py-5 rounded-2xl font-bold text-xs uppercase tracking-widest shadow-xl hover:theme-surface transition-colors flex items-center justify-center gap-2 border theme-border">
                      <Plus size={18} />
                      Create Account
                    </button>
                  </div>
                </form>

                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-4">
                    <CheckCircle2 size={16} className="text-green-500" />
                    <h4 className="text-xs font-bold theme-text uppercase tracking-widest">Active Members</h4>
                  </div>
                  <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 no-scrollbar">
                    {settings.accounts.map(acc => (
                      <div key={acc.id} className="group flex items-center justify-between theme-bg p-5 rounded-2xl border theme-border hover:border-primary/30 transition-all shadow-sm">
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg ${
                            acc.role === UserRole.ADMIN ? 'theme-elevated' : acc.role === UserRole.CASHIER ? 'bg-blue-500/10 text-blue-500' : 'bg-orange-500/10 text-orange-500'
                          }`}>
                            {acc.role === UserRole.ADMIN ? <Lock size={18} className="theme-text" /> : acc.role === UserRole.CASHIER ? <ShoppingBag size={18} /> : <Utensils size={18} />}
                          </div>
                          <div>
                            <p className="text-sm font-bold theme-text">{acc.fullName}</p>
                            <div className="flex gap-2 mt-1">
                              <span className="text-[9px] font-bold uppercase theme-text-muted tracking-wider">@{acc.username}</span>
                              <span className="text-[9px] font-black uppercase text-primary bg-primary/5 px-2 rounded-full">{acc.role}</span>
                            </div>
                          </div>
                        </div>
                        <button 
                          onClick={() => handleDeleteAccount(acc.id)}
                          className="w-10 h-10 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500 hover:text-white border border-red-500/20"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Brand & Identity */}
            <div className="theme-surface p-10 lg:p-12 rounded-[3.5rem] border theme-border shadow-sm space-y-12">
              <div className="flex items-center gap-4 border-b theme-border pb-8">
                <div className="w-14 h-14 bg-primary/10 text-primary rounded-2xl flex items-center justify-center shadow-inner">
                  <Globe size={28} />
                </div>
                <div>
                  <h3 className="text-2xl font-extrabold theme-text tracking-tight">Brand Identity</h3>
                  <p className="text-xs font-bold theme-text-muted uppercase tracking-widest mt-1">Configure your store presence</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                {[
                  { label: 'Arabic Store Name', value: settings.nameAr, key: 'nameAr', icon: Utensils },
                  { label: 'English Store Name', value: settings.nameEn, key: 'nameEn', icon: Utensils },
                  { label: 'Phone / WhatsApp', value: settings.phone, key: 'phone', icon: Phone },
                  { label: 'Logo URL', value: settings.logo, key: 'logo', icon: Globe },
                  { label: 'Background URL', value: settings.backgroundImage, key: 'backgroundImage', icon: Layers },
                  { label: 'Slogan (Arabic)', value: settings.sloganAr, key: 'sloganAr', icon: Edit2 },
                ].map((field) => (
                  <div key={field.key} className="space-y-2.5">
                    <label className="text-[10px] font-bold theme-text-muted uppercase tracking-widest ml-4 flex items-center gap-2">
                      <field.icon size={10} className="theme-text-muted opacity-50" />
                      {field.label}
                    </label>
                    <input 
                      type="text" 
                      value={field.value} 
                      onChange={e => onUpdateSettings({...settings, [field.key]: e.target.value})} 
                      className="w-full theme-bg p-5 rounded-[1.5rem] font-bold theme-text outline-none border theme-border focus:border-primary focus:theme-surface transition-all shadow-inner" 
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Printer & Hardware */}
            <div className="theme-surface p-10 lg:p-12 rounded-[3.5rem] border theme-border shadow-sm space-y-12">
              <div className="flex items-center gap-4 border-b theme-border pb-8">
                <div className="w-14 h-14 bg-blue-500/10 text-blue-500 rounded-2xl flex items-center justify-center shadow-inner">
                  <Printer size={28} />
                </div>
                <div>
                  <h3 className="text-2xl font-extrabold theme-text tracking-tight">Printer & Hardware</h3>
                  <p className="text-xs font-bold theme-text-muted uppercase tracking-widest mt-1">Configure POS peripherals</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div className="space-y-2.5">
                    <label className="text-[10px] font-bold theme-text-muted uppercase tracking-widest ml-4">Connection Type</label>
                    <select 
                      value={settings.printerConfig?.connectionType || 'NETWORK'} 
                      onChange={e => onUpdateSettings({
                        ...settings, 
                        printerConfig: { 
                          ...(settings.printerConfig || { ip: '192.168.1.100', port: 9100, connectionType: 'NETWORK', autoPrint: true, autoOpenDrawer: true }), 
                          connectionType: e.target.value as any 
                        }
                      })} 
                      className="w-full theme-bg p-5 rounded-[1.5rem] font-bold theme-text outline-none border theme-border focus:border-primary focus:theme-surface transition-all appearance-none cursor-pointer"
                    >
                      <option value="NETWORK">Network (IP)</option>
                      <option value="USB">USB (WebUSB)</option>
                      <option value="BLUETOOTH">Bluetooth (Native Only)</option>
                    </select>
                  </div>
                  {(!settings.printerConfig || settings.printerConfig.connectionType === 'NETWORK') && (
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2.5">
                        <label className="text-[10px] font-bold theme-text-muted uppercase tracking-widest ml-4">Printer IP</label>
                        <input 
                          type="text" 
                          value={settings.printerConfig?.ip || ''} 
                          onChange={e => onUpdateSettings({
                            ...settings, 
                            printerConfig: { 
                              ...(settings.printerConfig || { ip: '', port: 9100, connectionType: 'NETWORK', autoPrint: true, autoOpenDrawer: true }), 
                              ip: e.target.value 
                            }
                          })} 
                          placeholder="192.168.1.100"
                          className="w-full theme-bg p-5 rounded-[1.5rem] font-bold theme-text outline-none border theme-border focus:border-primary focus:theme-surface transition-all shadow-inner" 
                        />
                      </div>
                      <div className="space-y-2.5">
                        <label className="text-[10px] font-bold theme-text-muted uppercase tracking-widest ml-4">Port</label>
                        <input 
                          type="number" 
                          value={settings.printerConfig?.port || 9100} 
                          onChange={e => onUpdateSettings({
                            ...settings, 
                            printerConfig: { 
                              ...(settings.printerConfig || { ip: '', port: 9100, connectionType: 'NETWORK', autoPrint: true, autoOpenDrawer: true }), 
                              port: parseInt(e.target.value) 
                            }
                          })} 
                          className="w-full theme-bg p-5 rounded-[1.5rem] font-bold theme-text outline-none border theme-border focus:border-primary focus:theme-surface transition-all shadow-inner" 
                        />
                      </div>
                    </div>
                  )}
                </div>
                <div className="space-y-6 theme-bg p-8 rounded-[2.5rem] border theme-border">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 theme-surface rounded-xl flex items-center justify-center text-primary shadow-sm border theme-border">
                        <Printer size={18} />
                      </div>
                      <div>
                        <p className="text-sm font-bold theme-text">Auto Print Receipt</p>
                        <p className="text-[10px] theme-text-muted font-bold uppercase tracking-wider">Print on order submit</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => onUpdateSettings({
                        ...settings, 
                        printerConfig: { 
                          ...(settings.printerConfig || { ip: '192.168.1.100', port: 9100, connectionType: 'NETWORK', autoPrint: true, autoOpenDrawer: true }), 
                          autoPrint: !settings.printerConfig?.autoPrint 
                        }
                      })}
                      className={`w-12 h-6 rounded-full transition-all relative ${settings.printerConfig?.autoPrint ? 'bg-primary' : 'theme-bg border theme-border'}`}
                    >
                      <div className={`absolute top-1 w-4 h-4 rounded-full transition-all ${settings.printerConfig?.autoPrint ? 'right-1 bg-white' : 'left-1 theme-text-muted bg-current'}`} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 theme-surface rounded-xl flex items-center justify-center text-primary shadow-sm border theme-border">
                        <DollarSign size={18} />
                      </div>
                      <div>
                        <p className="text-sm font-bold theme-text">Auto Open Drawer</p>
                        <p className="text-[10px] theme-text-muted font-bold uppercase tracking-wider">Open on order submit</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => onUpdateSettings({
                        ...settings, 
                        printerConfig: { 
                          ...(settings.printerConfig || { ip: '192.168.1.100', port: 9100, connectionType: 'NETWORK', autoPrint: true, autoOpenDrawer: true }), 
                          autoOpenDrawer: !settings.printerConfig?.autoOpenDrawer 
                        }
                      })}
                      className={`w-12 h-6 rounded-full transition-all relative ${settings.printerConfig?.autoOpenDrawer ? 'bg-primary' : 'theme-bg border theme-border'}`}
                    >
                      <div className={`absolute top-1 w-4 h-4 rounded-full transition-all ${settings.printerConfig?.autoOpenDrawer ? 'right-1 bg-white' : 'left-1 theme-text-muted bg-current'}`} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Financials & Visuals */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-10">
              <div className="theme-surface p-10 lg:p-12 rounded-[3.5rem] border theme-border shadow-sm space-y-12">
                <div className="flex items-center gap-4 border-b theme-border pb-8">
                  <div className="w-14 h-14 bg-green-500/10 text-green-500 rounded-2xl flex items-center justify-center shadow-inner">
                    <DollarSign size={28} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-extrabold theme-text tracking-tight">Financials</h3>
                    <p className="text-xs font-bold theme-text-muted uppercase tracking-widest mt-1">Taxes and service charges</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-6">
                  {[
                    { label: 'Tax (VAT) %', value: settings.taxPercentage, key: 'taxPercentage' },
                    { label: 'Service Charge %', value: settings.serviceChargePercentage, key: 'serviceChargePercentage' },
                    { label: 'Min. Order Value', value: settings.minOrderValue, key: 'minOrderValue' },
                    { label: 'Currency (Arabic)', value: settings.currencyAr, key: 'currencyAr', isText: true },
                  ].map((field) => (
                    <div key={field.key} className="space-y-2.5">
                      <label className="text-[10px] font-bold theme-text-muted uppercase tracking-widest ml-4">{field.label}</label>
                      <input 
                        type={field.isText ? "text" : "number"} 
                        value={field.value} 
                        onChange={e => onUpdateSettings({...settings, [field.key]: field.isText ? e.target.value : parseFloat(e.target.value)})} 
                        className="w-full theme-bg p-5 rounded-[1.5rem] font-bold theme-text outline-none border theme-border focus:border-primary focus:theme-surface transition-all shadow-inner" 
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="theme-surface p-10 lg:p-12 rounded-[3.5rem] border theme-border shadow-sm space-y-12">
                <div className="flex items-center gap-4 border-b theme-border pb-8">
                  <div className="w-14 h-14 bg-purple-500/10 text-purple-500 rounded-2xl flex items-center justify-center shadow-inner">
                    <Palette size={28} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-extrabold theme-text tracking-tight">Visuals & UX</h3>
                    <p className="text-xs font-bold theme-text-muted uppercase tracking-widest mt-1">Customize app appearance</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <div className="space-y-2.5">
                    <label className="text-[10px] font-bold theme-text-muted uppercase tracking-widest ml-4">Primary Color</label>
                    <div className="flex gap-4">
                      <input 
                        type="color" 
                        value={settings.primaryColor} 
                        onChange={e => onUpdateSettings({...settings, primaryColor: e.target.value})} 
                        className="w-14 h-14 rounded-2xl cursor-pointer border-none bg-transparent shadow-sm" 
                      />
                      <input 
                        type="text" 
                        value={settings.primaryColor} 
                        readOnly 
                        className="flex-1 theme-bg p-4 rounded-2xl font-mono text-[10px] font-bold theme-text-muted border theme-border" 
                      />
                    </div>
                  </div>
                  <div className="space-y-2.5">
                    <label className="text-[10px] font-bold theme-text-muted uppercase tracking-widest ml-4">Border Radius</label>
                    <select 
                      value={settings.borderRadius} 
                      onChange={e => onUpdateSettings({...settings, borderRadius: e.target.value})} 
                      className="w-full theme-bg p-5 rounded-[1.5rem] font-bold theme-text outline-none border theme-border focus:border-primary focus:theme-surface transition-all appearance-none cursor-pointer"
                    >
                      <option value="0rem">Sharp (0px)</option>
                      <option value="1rem">Soft (16px)</option>
                      <option value="2.5rem">Rounded (40px)</option>
                      <option value="5rem">Maximum</option>
                    </select>
                  </div>
                  <div className="space-y-2.5 sm:col-span-2">
                    <label className="text-[10px] font-bold theme-text-muted uppercase tracking-widest ml-4">Hero Background Image URL</label>
                    <input 
                      type="text" 
                      value={settings.backgroundImage} 
                      onChange={e => onUpdateSettings({...settings, backgroundImage: e.target.value})} 
                      placeholder="https://images.unsplash.com/..."
                      className="w-full theme-bg p-5 rounded-[1.5rem] font-bold theme-text outline-none border theme-border focus:border-primary focus:theme-surface transition-all shadow-inner" 
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </main>
  </div>

  {isProductModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/80 backdrop-blur-xl">
          <form onSubmit={handleSaveProduct} className="theme-surface w-full max-w-4xl rounded-[3rem] overflow-hidden shadow-2xl animate-slide-up border theme-border flex flex-col max-h-[90vh]">
            <div className="p-8 theme-elevated theme-text flex justify-between items-center shrink-0 border-b theme-border">
              <div>
                <h3 className="text-xl font-extrabold uppercase tracking-tight">{editingProduct ? 'Edit Product' : 'New Product'}</h3>
                <p className="text-[10px] theme-text-muted font-bold uppercase tracking-widest mt-1">Advanced Catalog Controller</p>
              </div>
              <button type="button" onClick={() => setIsProductModalOpen(false)} className="w-12 h-12 rounded-2xl theme-bg flex items-center justify-center hover:theme-surface transition-all theme-text border theme-border">
                <X size={24} />
              </button>
            </div>

            <div className="p-8 lg:p-12 space-y-10 overflow-y-auto no-scrollbar flex-1">
              <div className="space-y-6">
                <h4 className="text-[10px] font-black theme-text-muted uppercase tracking-[0.2em] border-b theme-border pb-4">1. Basic Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold theme-text-muted uppercase ml-2">Arabic Name</label>
                    <input type="text" placeholder="مثلاً: برجر كلاسيك" value={productForm.nameAr} onChange={e=>setProductForm({...productForm, nameAr:e.target.value})} className="w-full theme-bg p-5 rounded-2xl font-bold theme-text outline-none border theme-border focus:border-primary focus:theme-surface transition-all" required />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold theme-text-muted uppercase ml-2">English Name</label>
                    <input type="text" placeholder="e.g. Classic Burger" value={productForm.nameEn} onChange={e=>setProductForm({...productForm, nameEn:e.target.value})} className="w-full theme-bg p-5 rounded-2xl font-bold theme-text outline-none border theme-border focus:border-primary focus:theme-surface transition-all" required />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold theme-text-muted uppercase ml-2">Arabic Description</label>
                    <textarea value={productForm.descriptionAr} onChange={e=>setProductForm({...productForm, descriptionAr:e.target.value})} className="w-full theme-bg p-5 rounded-2xl font-bold theme-text outline-none border theme-border focus:border-primary focus:theme-surface transition-all h-24 no-scrollbar" required />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold theme-text-muted uppercase ml-2">English Description</label>
                    <textarea value={productForm.descriptionEn} onChange={e=>setProductForm({...productForm, descriptionEn:e.target.value})} className="w-full theme-bg p-5 rounded-2xl font-bold theme-text outline-none border theme-border focus:border-primary focus:theme-surface transition-all h-24 no-scrollbar" required />
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <h4 className="text-[10px] font-black theme-text-muted uppercase tracking-[0.2em] border-b theme-border pb-4">2. Pricing & Inventory</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold theme-text-muted uppercase ml-2">Price ({settings.currencyAr})</label>
                    <input type="number" step="0.01" placeholder="0.00" value={productForm.price} onChange={e=>setProductForm({...productForm, price:e.target.value})} className="w-full theme-bg p-5 rounded-2xl font-bold theme-text outline-none border theme-border focus:border-primary focus:theme-surface transition-all" required />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold theme-text-muted uppercase ml-2">Stock Level</label>
                    <input type="number" value={productForm.stock} onChange={e=>setProductForm({...productForm, stock:e.target.value})} className="w-full theme-bg p-5 rounded-2xl font-bold theme-text outline-none border theme-border focus:border-primary focus:theme-surface transition-all" required />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold theme-text-muted uppercase ml-2">Category</label>
                    <select value={productForm.categoryId} onChange={e=>setProductForm({...productForm, categoryId:e.target.value})} className="w-full theme-bg p-5 rounded-2xl font-bold theme-text outline-none border theme-border focus:border-primary focus:theme-surface transition-all appearance-none cursor-pointer">
                      {categories.map(c => <option key={c.id} value={c.id}>{lang === 'ar' ? c.nameAr : c.nameEn}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <h4 className="text-[10px] font-black theme-text-muted uppercase tracking-[0.2em] border-b theme-border pb-4">3. Media Assets</h4>
                <div className="flex flex-col sm:flex-row gap-8 items-start">
                   <div className="w-40 h-40 theme-bg rounded-[2.5rem] overflow-hidden shadow-inner flex items-center justify-center border theme-border shrink-0">
                     {productForm.image ? (
                       <img src={productForm.image} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                     ) : (
                       <Image size={48} className="theme-text-muted opacity-20" />
                     )}
                   </div>
                   <div className="flex-1 w-full space-y-2">
                    <label className="text-[10px] font-bold theme-text-muted uppercase ml-2">Image URL</label>
                    <input type="text" placeholder="https://..." value={productForm.image} onChange={e=>setProductForm({...productForm, image:e.target.value})} className="w-full theme-bg p-5 rounded-2xl font-bold theme-text outline-none border theme-border focus:border-primary focus:theme-surface transition-all" required />
                    <p className="text-[9px] theme-text-muted font-medium px-2 italic">Provide a high-quality direct link to the product image.</p>
                   </div>
                </div>
              </div>
            </div>

            <div className="p-8 theme-bg shrink-0 border-t theme-border flex gap-4">
              <button type="button" onClick={() => setIsProductModalOpen(false)} className="flex-1 theme-surface theme-text-muted py-5 rounded-2xl font-bold text-xs uppercase tracking-widest border theme-border hover:theme-bg transition-colors">
                Cancel
              </button>
              <button type="submit" className="flex-[2] bg-primary text-white py-5 rounded-2xl font-bold text-xs uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-[1.02] transition-transform flex items-center justify-center gap-2">
                <Save size={18} />
                Save Product
              </button>
            </div>
          </form>
        </div>
      )}

      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/80 backdrop-blur-xl">
          <form onSubmit={handleSaveCategory} className="theme-surface w-full max-w-2xl rounded-[3rem] overflow-hidden shadow-2xl animate-slide-up border theme-border flex flex-col">
            <div className="p-8 theme-elevated theme-text flex justify-between items-center shrink-0 border-b theme-border">
              <div>
                <h3 className="text-xl font-extrabold uppercase tracking-tight">{editingCategory ? 'Edit Category' : 'New Category'}</h3>
                <p className="text-[10px] theme-text-muted font-bold uppercase tracking-widest mt-1">Menu Structure Controller</p>
              </div>
              <button type="button" onClick={() => setIsCategoryModalOpen(false)} className="w-12 h-12 rounded-2xl theme-bg flex items-center justify-center hover:theme-surface transition-all theme-text border theme-border">
                <X size={24} />
              </button>
            </div>

            <div className="p-10 space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold theme-text-muted uppercase ml-2">Arabic Name</label>
                  <input type="text" value={categoryForm.nameAr} onChange={e=>setCategoryForm({...categoryForm, nameAr:e.target.value})} className="w-full theme-bg p-5 rounded-2xl font-bold theme-text outline-none border theme-border focus:border-primary focus:theme-surface transition-all" required />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold theme-text-muted uppercase ml-2">English Name</label>
                  <input type="text" value={categoryForm.nameEn} onChange={e=>setCategoryForm({...categoryForm, nameEn:e.target.value})} className="w-full theme-bg p-5 rounded-2xl font-bold theme-text outline-none border theme-border focus:border-primary focus:theme-surface transition-all" required />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold theme-text-muted uppercase ml-2">Category Icon URL</label>
                <div className="flex gap-6 items-center">
                  <div className="w-20 h-20 theme-bg rounded-2xl flex items-center justify-center shrink-0 border theme-border shadow-inner">
                    <img src={categoryForm.image || 'https://cdn-icons-png.flaticon.com/512/3075/3075977.png'} className="w-12 h-12 object-contain" referrerPolicy="no-referrer" />
                  </div>
                  <input type="text" placeholder="https://..." value={categoryForm.image} onChange={e=>setCategoryForm({...categoryForm, image:e.target.value})} className="flex-1 theme-bg p-5 rounded-2xl font-bold theme-text outline-none border theme-border focus:border-primary focus:theme-surface transition-all" />
                </div>
              </div>

              <div className="flex gap-4">
                <button type="button" onClick={() => setIsCategoryModalOpen(false)} className="flex-1 theme-bg theme-text-muted py-5 rounded-2xl font-bold text-xs uppercase tracking-widest border theme-border hover:theme-surface transition-colors">
                  Cancel
                </button>
                <button type="submit" className="flex-[2] bg-primary text-white py-5 rounded-2xl font-bold text-xs uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-[1.02] transition-transform flex items-center justify-center gap-2">
                  <Save size={18} />
                  Save Category
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {isPromoModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/80 backdrop-blur-xl">
          <form onSubmit={handleSavePromo} className="theme-surface w-full max-w-2xl rounded-[3rem] overflow-hidden shadow-2xl animate-slide-up border theme-border flex flex-col">
            <div className="p-8 theme-elevated theme-text flex justify-between items-center shrink-0 border-b theme-border">
              <div>
                <h3 className="text-xl font-extrabold uppercase tracking-tight">New Promo Code</h3>
                <p className="text-[10px] theme-text-muted font-bold uppercase tracking-widest mt-1">Discount & Offers Manager</p>
              </div>
              <button type="button" onClick={() => setIsPromoModalOpen(false)} className="w-12 h-12 rounded-2xl theme-bg flex items-center justify-center hover:theme-surface transition-all theme-text border theme-border">
                <X size={24} />
              </button>
            </div>

            <div className="p-10 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold theme-text-muted uppercase ml-2">Promo Code</label>
                  <input type="text" value={promoForm.code} onChange={e=>setPromoForm({...promoForm, code:e.target.value})} className="w-full theme-bg p-5 rounded-2xl font-bold theme-text outline-none border theme-border focus:border-primary focus:theme-surface transition-all" placeholder="E.G. WELCOME10" required />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold theme-text-muted uppercase ml-2">Discount Percentage (%)</label>
                  <input type="number" value={promoForm.discountPercentage} onChange={e=>setPromoForm({...promoForm, discountPercentage:e.target.value})} className="w-full theme-bg p-5 rounded-2xl font-bold theme-text outline-none border theme-border focus:border-primary focus:theme-surface transition-all" placeholder="10" required />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold theme-text-muted uppercase ml-2">Expiry Date (Optional)</label>
                  <input type="date" value={promoForm.expiryDate} onChange={e=>setPromoForm({...promoForm, expiryDate:e.target.value})} className="w-full theme-bg p-5 rounded-2xl font-bold theme-text outline-none border theme-border focus:border-primary focus:theme-surface transition-all" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold theme-text-muted uppercase ml-2">Min Order Value (Optional)</label>
                  <input type="number" value={promoForm.minOrderValue} onChange={e=>setPromoForm({...promoForm, minOrderValue:e.target.value})} className="w-full theme-bg p-5 rounded-2xl font-bold theme-text outline-none border theme-border focus:border-primary focus:theme-surface transition-all" placeholder="0.00" />
                </div>
              </div>

              <div className="flex gap-4">
                <button type="button" onClick={() => setIsPromoModalOpen(false)} className="flex-1 theme-bg theme-text-muted py-5 rounded-2xl font-bold text-xs uppercase tracking-widest border theme-border hover:theme-surface transition-colors">
                  Cancel
                </button>
                <button type="submit" className="flex-[2] bg-primary text-white py-5 rounded-2xl font-bold text-xs uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-[1.02] transition-transform flex items-center justify-center gap-2">
                  <Save size={18} />
                  Save Promo
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </>
  );
};

export default AdminPanel;
