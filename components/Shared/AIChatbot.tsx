
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, Send, X, Bot, Sparkles, User } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { Product, Category, RestaurantSettings } from '../../types';

interface AIChatbotProps {
  products: Product[];
  categories: Category[];
  settings: RestaurantSettings;
  lang: 'ar' | 'en';
}

const AIChatbot: React.FC<AIChatbotProps> = ({ products, categories, settings, lang }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'model'; text: string }[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const generateSystemInstruction = () => {
    const menuData = products.map(p => ({
      name: lang === 'ar' ? p.nameAr : p.nameEn,
      price: p.price,
      description: lang === 'ar' ? p.descriptionAr : p.descriptionEn,
      category: categories.find(c => c.id === p.categoryId)?.nameAr || 'General',
      available: p.isAvailable && p.stock > 0
    }));

    return `
      You are a helpful AI assistant for ${lang === 'ar' ? settings.nameAr : settings.nameEn}.
      Your goal is to help customers browse the menu and answer questions about our food and services.
      
      Restaurant Info:
      - Name: ${lang === 'ar' ? settings.nameAr : settings.nameEn}
      - Slogan: ${lang === 'ar' ? settings.sloganAr : settings.sloganEn}
      - Address: ${lang === 'ar' ? settings.addressAr : settings.addressEn}
      - Phone: ${settings.phone}
      
      Menu Data:
      ${JSON.stringify(menuData, null, 2)}
      
      Instructions:
      1. Be polite and professional.
      2. Answer in ${lang === 'ar' ? 'Arabic' : 'English'}.
      3. If a customer asks for a recommendation, suggest popular items based on the menu.
      4. If an item is not available, inform them politely.
      5. Keep your answers concise and appetizing.
      6. Do not mention that you are an AI unless asked.
      7. If you don't know something, suggest they call a waiter.
    `;
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setInput('');
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const model = ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [...messages.map(m => ({ role: m.role, parts: [{ text: m.text }] })), { role: 'user', parts: [{ text: userMessage }] }],
        config: {
          systemInstruction: generateSystemInstruction(),
        }
      });

      const response = await model;
      const text = response.text || (lang === 'ar' ? 'عذراً، حدث خطأ ما' : 'Sorry, something went wrong');
      
      setMessages(prev => [...prev, { role: 'model', text }]);
    } catch (error) {
      console.error("AI Error:", error);
      setMessages(prev => [...prev, { role: 'model', text: lang === 'ar' ? 'عذراً، واجهت مشكلة في الاتصال' : 'Sorry, I encountered a connection issue' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <motion.button
        initial={{ scale: 0, rotate: -45 }}
        animate={{ scale: 1, rotate: 0 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(true)}
        className="fixed bottom-24 right-6 w-16 h-16 bg-primary text-white rounded-full shadow-2xl flex items-center justify-center z-50 border-4 border-white"
      >
        <Bot size={32} />
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute -top-1 -right-1 bg-accent text-white p-1 rounded-full"
        >
          <Sparkles size={12} />
        </motion.div>
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.8 }}
            className={`fixed bottom-6 right-6 w-[90vw] max-w-[400px] h-[600px] theme-surface rounded-[2.5rem] shadow-heavy border theme-border flex flex-col z-[1000] overflow-hidden ${lang === 'ar' ? 'font-arabic' : ''}`}
          >
            {/* Header */}
            <div className="bg-primary p-6 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
                  <Bot size={24} />
                </div>
                <div>
                  <h3 className="font-black text-lg leading-tight">{lang === 'ar' ? 'مساعد البرنس الذكي' : 'Al Prince AI'}</h3>
                  <p className="text-[10px] opacity-80 uppercase tracking-widest font-bold">{lang === 'ar' ? 'متصل الآن' : 'Always Online'}</p>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="w-10 h-10 rounded-2xl hover:bg-white/20 flex items-center justify-center transition-colors">
                <X size={24} />
              </button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar theme-bg">
              {messages.length === 0 && (
                <div className="text-center py-12">
                  <div className="w-20 h-20 bg-primary-soft text-primary rounded-[2rem] flex items-center justify-center mx-auto mb-4">
                    <Sparkles size={40} />
                  </div>
                  <h4 className="font-black theme-text mb-2">{lang === 'ar' ? 'أهلاً بك!' : 'Welcome!'}</h4>
                  <p className="text-sm theme-text-muted px-8">
                    {lang === 'ar' 
                      ? 'أنا هنا لمساعدتك في اختيار وجبتك المفضلة والإجابة على استفساراتك.' 
                      : 'I am here to help you choose your favorite meal and answer your questions.'}
                  </p>
                </div>
              )}
              {messages.map((m, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: m.role === 'user' ? 20 : -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[80%] p-4 rounded-3xl font-bold text-sm shadow-soft ${
                    m.role === 'user' 
                      ? 'bg-primary text-white rounded-tr-none' 
                      : 'theme-surface theme-text border theme-border rounded-tl-none'
                  }`}>
                    {m.text}
                  </div>
                </motion.div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="theme-surface p-4 rounded-3xl rounded-tl-none border theme-border flex gap-1">
                    <motion.div animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 0.6 }} className="w-2 h-2 bg-primary rounded-full" />
                    <motion.div animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} className="w-2 h-2 bg-primary rounded-full" />
                    <motion.div animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} className="w-2 h-2 bg-primary rounded-full" />
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-6 theme-surface border-t theme-border">
              <div className="relative flex items-center gap-2">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder={lang === 'ar' ? 'اسألني أي شيء...' : 'Ask me anything...'}
                  className="flex-1 theme-bg p-4 pr-14 rounded-2xl border theme-border outline-none focus:ring-2 focus:ring-primary theme-text font-bold"
                />
                <button
                  onClick={handleSend}
                  disabled={isLoading || !input.trim()}
                  className="absolute right-2 w-10 h-10 bg-primary text-white rounded-xl flex items-center justify-center shadow-lg hover:opacity-90 disabled:opacity-50 transition-all"
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AIChatbot;
