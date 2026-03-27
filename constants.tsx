
import { Category, Product, Table } from './types';

export const CATEGORIES: Category[] = [
  { 
    id: 'cat1', 
    nameEn: 'Burgers', 
    nameAr: 'البرجر', 
    image: 'https://cdn-icons-png.flaticon.com/512/3075/3075977.png' 
  },
  { 
    id: 'cat2', 
    nameEn: 'Appetizers', 
    nameAr: 'المقبلات', 
    image: 'https://cdn-icons-png.flaticon.com/512/2515/2515183.png' 
  },
  { 
    id: 'cat3', 
    nameEn: 'Drinks', 
    nameAr: 'المشروبات', 
    image: 'https://cdn-icons-png.flaticon.com/512/3126/3126916.png' 
  },
  { 
    id: 'cat4', 
    nameEn: 'Desserts', 
    nameAr: 'الحلويات', 
    image: 'https://cdn-icons-png.flaticon.com/512/3411/3411332.png' 
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 'p1',
    nameEn: 'Truffle Angus Burger',
    nameAr: 'أنغوس برجر بالترفل',
    price: 18.50,
    descriptionEn: 'Premium Angus beef, black truffle aioli, aged cheddar.',
    descriptionAr: 'لحم أنغوس فاخر، صوص الترفل الأسود، جبن شيدر معتق.',
    categoryId: 'cat1',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=400&q=80',
    isAvailable: true,
    stock: 50,
    options: [
      { id: 'opt1', nameEn: 'Extra Cheese', nameAr: 'جبنة إضافية', price: 2.00 },
      { id: 'opt2', nameEn: 'Beef Bacon', nameAr: 'بيكون بقري', price: 3.00 },
    ]
  },
  {
    id: 'p3',
    nameEn: 'Loaded Volcano Fries',
    nameAr: 'بطاطس البركان',
    price: 9.99,
    descriptionEn: 'Spicy cheese sauce, jalapeños, crispy onions.',
    descriptionAr: 'صوص الجبن الحار، هالابينو، بصل مقرمش.',
    categoryId: 'cat2',
    image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=400&q=80',
    isAvailable: true,
    stock: 30,
    options: [
      { id: 'opt3', nameEn: 'Extra Jalapeños', nameAr: 'هالابينو إضافي', price: 0.50 },
    ]
  },
  {
    id: 'p4',
    nameEn: 'Hibiscus Iced Tea',
    nameAr: 'شاي كركديه مثلج',
    price: 5.50,
    descriptionEn: 'Cold brewed hibiscus with a hint of cinnamon.',
    descriptionAr: 'كركديه بارد مع لمسة قرفة.',
    categoryId: 'cat3',
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=400&q=80',
    isAvailable: true,
    stock: 100,
  }
];

export const TABLES: Table[] = Array.from({ length: 15 }, (_, i) => ({
  id: `t${i + 1}`,
  tableNumber: (i + 1).toString(),
}));
