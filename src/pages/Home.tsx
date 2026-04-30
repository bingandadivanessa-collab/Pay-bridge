import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { onSnapshot, query, where, orderBy, limit, collection } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/utils';
import { ServiceListing, ServiceCategory } from '../types';
import ServiceCard from '../components/ServiceCard';
import Header from '../components/Header';
import { Search as SearchIcon, Download, Zap, Globe } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Home() {
  const navigate = useNavigate();
  const [services, setServices] = useState<ServiceListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<ServiceCategory | 'All'>('All');

  const [showInstallPrompt, setShowInstallPrompt] = useState(false);

  useEffect(() => {
    // Basic detection for PWA install state (simplified)
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
    if (!isStandalone) {
      const timer = setTimeout(() => setShowInstallPrompt(true), 3000);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    const servicesPath = 'services';
    const servicesRef = collection(db, servicesPath);
    let q = query(
      servicesRef,
      where('status', '==', 'active'),
      orderBy('createdAt', 'desc'),
      limit(20)
    );

    if (activeCategory !== 'All') {
      q = query(
        servicesRef,
        where('status', '==', 'active'),
        where('category', '==', activeCategory),
        orderBy('createdAt', 'desc'),
        limit(20)
      );
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ServiceListing));
      setServices(data);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, servicesPath);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [activeCategory]);

  return (
    <div className="pb-24 min-h-screen bg-gray-50">
      <Header 
        title="PayBridge" 
        actions={
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-500/20">
              <Zap size={20} className="text-white fill-white" />
            </div>
          </div>
        }
      />
      
      <div className="px-6 py-4">
        {/* Brand/Hero Section */}
        <div className="mb-8 mt-4">
           <div className="flex items-end gap-3 mb-2">
              <h1 className="text-4xl font-black text-gray-900 tracking-tighter leading-none">
                 Global <br />Marketplace.
              </h1>
              <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center text-orange-600 rotate-12 mb-1">
                 <Globe size={28} />
              </div>
           </div>
           <p className="text-gray-400 font-medium text-sm mb-6">Scale your business across borders with escrow protection.</p>
           
           <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
              <div className="bg-white px-4 py-3 rounded-2xl border border-gray-100 flex items-center gap-3 shrink-0">
                 <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center text-white">
                    <Zap size={16} className="text-orange-500 fill-orange-500" />
                 </div>
                 <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Escrow</p>
                    <p className="text-xs font-bold text-gray-900">Secure Payments</p>
                 </div>
              </div>
              <div className="bg-white px-4 py-3 rounded-2xl border border-gray-100 flex items-center gap-3 shrink-0">
                 <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center text-white">
                    <Globe size={16} />
                 </div>
                 <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Bridge</p>
                    <p className="text-xs font-bold text-gray-900">WA • TG • DC</p>
                 </div>
              </div>
              <div className="bg-white px-4 py-3 rounded-2xl border border-gray-100 flex items-center gap-3 shrink-0">
                 <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
                    <Zap size={16} className="fill-white" />
                 </div>
                 <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Global</p>
                    <p className="text-xs font-bold text-gray-900">African Markets</p>
                 </div>
              </div>
           </div>
        </div>

        {/* Install Prompt */}
        <AnimatePresence>
          {showInstallPrompt && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="mb-8 bg-blue-600 rounded-[32px] p-6 text-white shadow-xl shadow-blue-600/20 relative overflow-hidden"
            >
              <button 
                onClick={() => setShowInstallPrompt(false)}
                className="absolute top-4 right-4 text-white/50 hover:text-white"
              >
                <Download size={18} className="rotate-180" />
              </button>
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center">
                  <Download size={24} />
                </div>
                <div>
                  <h3 className="font-black text-lg leading-tight">Install the App</h3>
                  <p className="text-white/70 text-xs font-bold uppercase tracking-widest">For your phone</p>
                </div>
              </div>
              <p className="text-sm font-medium text-white/80 mb-6 leading-relaxed">
                Add PayBridge to your home screen for instant access and the best experience.
              </p>
              <div className="flex gap-2">
                <button 
                  onClick={() => navigate('/profile')}
                  className="flex-1 bg-white text-blue-600 h-12 rounded-2xl font-black text-sm active:scale-95 transition-transform"
                >
                  View Steps
                </button>
                <button 
                  onClick={() => setShowInstallPrompt(false)}
                  className="px-6 bg-white/10 hover:bg-white/20 h-12 rounded-2xl font-black text-sm"
                >
                  Dismiss
                </button>
              </div>
              <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-white/10 rounded-full blur-3xl" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Search Bar */}
        <div className="relative mb-6">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
            <SearchIcon size={20} />
          </div>
          <input 
            type="text" 
            placeholder="Search for services..." 
            className="w-full bg-white border border-gray-100 rounded-2xl py-4 pl-12 pr-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500/10 focus:border-orange-500 transition-all shadow-sm"
          />
        </div>

        {/* Categories */}
        <div className="flex gap-3 overflow-x-auto pb-4 -mx-6 px-6 no-scrollbar">
          {['All', ...Object.values(ServiceCategory)].map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat as any)}
              className={`whitespace-nowrap px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeCategory === cat 
                  ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20' 
                  : 'bg-white text-gray-400 border border-gray-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Trending Services */}
        <div className="mt-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">Trending Services</h2>
            <button className="text-orange-500 text-xs font-bold">See All</button>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="aspect-[3/4] bg-white rounded-2xl animate-pulse border border-gray-100" />
              ))}
            </div>
          ) : services.length > 0 ? (
            <div className="grid grid-cols-2 gap-4">
              {services.map((service) => (
                <ServiceCard key={service.id} service={service} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-12 text-center border border-gray-100">
              <div className="w-16 h-16 bg-gray-50 rounded-full mx-auto mb-4 flex items-center justify-center text-gray-300">
                <SearchIcon size={32} />
              </div>
              <p className="text-gray-500 font-medium">No services found in this category.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
