import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc, getDocs, query, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/utils';
import { useAuth } from '../components/AuthContext';
import { ServiceCategory, ServiceListing } from '../types';
import Header from '../components/Header';
import { ArrowRight, Check, AlertCircle, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Paywall from '../components/Paywall';

export default function Sell() {
  const { user, profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [isPaywallOpen, setIsPaywallOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: 5,
    category: ServiceCategory.DESIGN,
    deliveryTime: '2 Days',
    phone: profile?.phoneNumber || '',
    telegram: profile?.telegram || '',
    discord: profile?.discord || '',
  });

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white">
        <div className="w-12 h-12 border-4 border-orange-500/10 border-t-orange-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="p-12 text-center h-screen flex flex-col justify-center items-center bg-gray-50">
        <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mb-6 text-orange-600">
           <AlertCircle size={40} />
        </div>
        <h2 className="text-2xl font-black text-gray-900 mb-2">Login Required</h2>
        <p className="text-gray-500 mb-8 max-w-[240px]">You need to be signed in to sell your services on PayBridge.</p>
        <button 
          onClick={() => navigate('/login')}
          className="bg-orange-500 text-white font-bold h-14 w-full max-w-[200px] rounded-2xl shadow-xl shadow-orange-500/20 active:scale-95 transition-all"
        >
          Sign In Now
        </button>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setLoading(true);
    
    const servicesPath = 'services';
    try {
      // Check limits
      const isStarter = !profile.plan || profile.plan === 'starter';
      if (isStarter) {
        const q = query(collection(db, servicesPath), where('sellerId', '==', profile.uid), where('status', '==', 'active'));
        const snap = await getDocs(q);
        if (snap.size >= 10) {
          setIsPaywallOpen(true);
          setLoading(false);
          return;
        }
      }

      const servicesRef = collection(db, servicesPath);
      const newService: Omit<ServiceListing, 'id'> = {
        sellerId: profile.uid,
        sellerName: profile.displayName,
        sellerPhoto: profile.photoURL,
        sellerPhone: formData.phone || profile.phoneNumber,
        sellerTelegram: formData.telegram,
        sellerDiscord: formData.discord,
        sellerEmail: profile.email,
        title: formData.title,
        description: formData.description,
        price: Number(formData.price),
        category: formData.category,
        deliveryTime: formData.deliveryTime,
        isFeatured: false,
        status: 'active',
        rating: 5,
        reviewCount: 0,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      
      await addDoc(servicesRef, newService);
      setSuccess(true);
      setTimeout(() => navigate('/'), 2000);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, servicesPath);
      setLoading(false);
    }
  };

  return (
    <div className="pb-32 bg-white min-h-screen">
      <Header title="Sell a Service" />
      
      <AnimatePresence>
        {success ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-8 text-center pt-24"
          >
             <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-8 text-green-500">
                <Check size={48} />
             </div>
             <h2 className="text-3xl font-black text-gray-900 mb-4 tracking-tight">Listing Created!</h2>
             <p className="text-gray-500 font-medium">Your service is now live on the marketplace.</p>
          </motion.div>
        ) : (
          <div className="px-6 py-8">
            <h2 className="text-3xl font-black text-gray-900 mb-2 tracking-tight">Create a Listing</h2>
            <p className="text-gray-400 font-medium text-sm mb-8">Tell us what you're offering to the world.</p>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-[10px] uppercase font-black text-gray-400 tracking-widest mb-2 px-1">Service Title</label>
                <input 
                  required
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  type="text" 
                  placeholder="e.g. I will design a professional logo" 
                  className="w-full bg-gray-50 border-none rounded-2xl py-5 px-6 font-semibold text-gray-900 placeholder:text-gray-300 focus:ring-2 focus:ring-orange-500/20 transition-all shadow-inner"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase font-black text-gray-400 tracking-widest mb-2 px-1">Price ($)</label>
                  <input 
                    required
                    value={formData.price}
                    onChange={e => setFormData({...formData, price: Number(e.target.value)})}
                    type="number" 
                    min="5"
                    className="w-full bg-gray-50 border-none rounded-2xl py-5 px-6 font-semibold text-gray-900 focus:ring-2 focus:ring-orange-500/20 transition-all shadow-inner"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-black text-gray-400 tracking-widest mb-2 px-1">Category</label>
                  <select 
                    value={formData.category}
                    onChange={e => setFormData({...formData, category: e.target.value as ServiceCategory})}
                    className="w-full bg-gray-50 border-none rounded-2xl py-5 px-6 font-semibold text-gray-900 focus:ring-2 focus:ring-orange-500/20 transition-all shadow-inner appearance-none"
                  >
                    {Object.values(ServiceCategory).map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-black text-gray-400 tracking-widest mb-2 px-1">Description</label>
                <textarea 
                  required
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  rows={4}
                  placeholder="Describe your service in detail..." 
                  className="w-full bg-gray-50 border-none rounded-2xl py-5 px-6 font-semibold text-gray-900 placeholder:text-gray-300 focus:ring-2 focus:ring-orange-500/20 transition-all shadow-inner resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase font-black text-gray-400 tracking-widest mb-2 px-1">Delivery Time</label>
                  <input 
                    required
                    value={formData.deliveryTime}
                    onChange={e => setFormData({...formData, deliveryTime: e.target.value})}
                    type="text" 
                    placeholder="e.g. 2 Days"
                    className="w-full bg-gray-50 border-none rounded-2xl py-5 px-6 font-semibold text-gray-900 focus:ring-2 focus:ring-orange-500/20 transition-all shadow-inner"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-black text-gray-400 tracking-widest mb-2 px-1">WhatsApp Number</label>
                  <input 
                    required
                    value={formData.phone}
                    onChange={e => setFormData({...formData, phone: e.target.value})}
                    type="tel" 
                    placeholder="+263 77..."
                    className="w-full bg-gray-50 border-none rounded-2xl py-5 px-6 font-semibold text-gray-900 focus:ring-2 focus:ring-orange-500/20 transition-all shadow-inner"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase font-black text-gray-400 tracking-widest mb-2 px-1">Telegram (Optional)</label>
                  <input 
                    value={formData.telegram}
                    onChange={e => setFormData({...formData, telegram: e.target.value})}
                    type="text" 
                    placeholder="@username"
                    className="w-full bg-gray-50 border-none rounded-2xl py-5 px-6 font-semibold text-gray-900 focus:ring-2 focus:ring-orange-500/20 transition-all shadow-inner"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-black text-gray-400 tracking-widest mb-2 px-1">Discord (Optional)</label>
                  <input 
                    value={formData.discord}
                    onChange={e => setFormData({...formData, discord: e.target.value})}
                    type="text" 
                    placeholder="User#0000"
                    className="w-full bg-gray-50 border-none rounded-2xl py-5 px-6 font-semibold text-gray-900 focus:ring-2 focus:ring-orange-500/20 transition-all shadow-inner"
                  />
                </div>
              </div>

              <div className="pt-4">
                <button 
                  disabled={loading}
                  type="submit"
                  className="w-full bg-orange-500 text-white font-black h-16 rounded-3xl shadow-2xl shadow-orange-500/40 flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50 transition-all"
                >
                  {loading ? 'Creating...' : 'Publish Service'}
                  {!loading && <ArrowRight size={20} />}
                </button>
              </div>
            </form>
          </div>
        )}
      </AnimatePresence>

      <Paywall isOpen={isPaywallOpen} onClose={() => setIsPaywallOpen(false)} />
    </div>
  );
}
