import React, { useState, useEffect } from 'react';
import { useAuth } from '../components/AuthContext';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { LogOut, Settings, Package, Globe, Star, ChevronRight, Zap, Download, ShoppingBag, Clock, CheckCircle, XCircle } from 'lucide-react';
import { collection, query, where, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/utils';
import { ServiceListing, Order, OrderStatus } from '../types';
import ServiceCard from '../components/ServiceCard';
import Paywall from '../components/Paywall';
import { motion, AnimatePresence } from 'motion/react';

type Tab = 'services' | 'purchases' | 'sales';

export default function Profile() {
  const { profile, logOut, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [services, setServices] = useState<ServiceListing[]>([]);
  const [purchases, setPurchases] = useState<Order[]>([]);
  const [sales, setSales] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('services');
  const [isPaywallOpen, setIsPaywallOpen] = useState(false);

  async function fetchData() {
    if (!profile) return;
    setLoading(true);
    try {
      // My Services
      const servicesSnap = await getDocs(query(collection(db, 'services'), where('sellerId', '==', profile.uid)));
      setServices(servicesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as ServiceListing)));

      // My Purchases
      const purchasesSnap = await getDocs(query(collection(db, 'orders'), where('buyerId', '==', profile.uid)));
      setPurchases(purchasesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order)));

      // My Sales
      const salesSnap = await getDocs(query(collection(db, 'orders'), where('sellerId', '==', profile.uid)));
      setSales(salesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order)));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (profile) fetchData();
    else if (!authLoading) setLoading(false);
  }, [profile, authLoading]);

  const updateOrderStatus = async (orderId: string, newStatus: OrderStatus) => {
    try {
      const orderRef = doc(db, 'orders', orderId);
      await updateDoc(orderRef, { 
        status: newStatus,
        updatedAt: Date.now(),
        ...(newStatus === OrderStatus.DELIVERED ? { deliveredAt: Date.now() } : {}),
        ...(newStatus === OrderStatus.COMPLETED ? { completedAt: Date.now() } : {}),
      });
      fetchData();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'orders');
    }
  };

  if (authLoading) return <div className="p-12 text-center">Loading auth...</div>;

  if (!profile) {
    return (
      <div className="p-12 text-center h-screen flex flex-col justify-center items-center bg-gray-50 px-6">
        <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mb-8 text-gray-400">
           <Globe size={48} />
        </div>
        <h2 className="text-3xl font-black text-gray-900 mb-2">Connect to Global</h2>
        <p className="text-gray-500 mb-8 max-w-[280px]">Join thousands of entrepreneurs selling their skills globally.</p>
        <button 
          onClick={() => navigate('/login')}
          className="bg-orange-500 text-white font-black h-16 w-full max-w-[240px] rounded-3xl shadow-2xl shadow-orange-500/20 active:scale-95 transition-all"
        >
          Sign In with Google
        </button>
      </div>
    );
  }

  return (
    <div className="pb-32 bg-gray-50 min-h-screen">
      <div className="bg-orange-500 pt-16 pb-24 px-6 relative">
         <div className="flex justify-between items-start text-white mb-8">
            <h1 className="text-2xl font-black tracking-tight">Profile</h1>
            <div className="flex gap-2">
               <button className="p-2 bg-white/10 rounded-xl"><Settings size={20} /></button>
               <button onClick={logOut} className="p-2 bg-white/10 rounded-xl"><LogOut size={20} /></button>
            </div>
         </div>
         
         <div className="absolute -bottom-16 left-6 right-6 bg-white rounded-3xl p-6 shadow-xl shadow-black/5 flex flex-col items-center">
            <img 
              src={profile.photoURL} 
              alt={profile.displayName}
              className="w-24 h-24 rounded-full border-4 border-white shadow-lg -mt-16 mb-4"
            />
            <h2 className="text-xl font-black text-gray-900 mb-1 leading-none">{profile.displayName}</h2>
            <div className="flex items-center gap-2 mb-4">
               <span className="text-[10px] font-black uppercase tracking-widest bg-gray-100 text-gray-400 px-2 py-0.5 rounded-full">
                  {profile.plan || 'Starter'}
               </span>
               <div className="flex items-center gap-1 text-orange-500">
                  <Star size={12} fill="currentColor" />
                  <span className="font-bold text-xs">{profile.rating.toFixed(1)}</span>
               </div>
            </div>
            
            <div className="w-full flex gap-4 pt-4 border-t border-gray-50">
               <div className="flex-1 text-center">
                  <p className="font-black text-gray-900">{services.length}</p>
                  <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest">Services</p>
               </div>
               <div className="flex-1 text-center border-x border-gray-50">
                  <p className="font-black text-gray-900">0</p>
                  <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest">Sales</p>
               </div>
               <div className="flex-1 text-center">
                  <p className="font-black text-gray-900">{profile.country}</p>
                  <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest">Local</p>
               </div>
            </div>
         </div>
      </div>

      <div className="px-6 mt-20 space-y-6">
        {/* Upgrade Banner */}
        {profile.plan !== 'standard' && (
          <button 
            onClick={() => setIsPaywallOpen(true)}
            className="w-full bg-gradient-to-r from-gray-900 to-gray-800 rounded-3xl p-6 flex items-center justify-between shadow-xl shadow-black/10 overflow-hidden relative group"
          >
             <div className="relative z-10 text-left">
                <h3 className="text-white font-black text-lg mb-1 flex items-center gap-2">
                   Level Up <Zap size={18} className="text-orange-500 fill-orange-500" />
                </h3>
                <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">Upgrade to Standard</p>
             </div>
             <ChevronRight className="text-white relative z-10 group-hover:translate-x-1 transition-transform" />
             <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-2xl -mr-16 -mt-16" />
          </button>
        )}

        {/* Tabs */}
        <div className="flex bg-white p-1.5 rounded-2xl shadow-sm border border-gray-100">
           {(['services', 'purchases', 'sales'] as Tab[]).map((tab) => (
             <button
               key={tab}
               onClick={() => setActiveTab(tab)}
               className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                 activeTab === tab 
                 ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20' 
                 : 'text-gray-400 hover:text-gray-600'
               }`}
             >
               {tab}
             </button>
           ))}
        </div>

        {activeTab === 'services' && (
           <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
           >
              <div>
                 <div className="flex items-center justify-between mb-4">
                    <h3 className="font-black text-gray-900 uppercase text-[10px] tracking-widest">My Listings</h3>
                    <button 
                      onClick={() => navigate('/sell')}
                      className="bg-orange-50 text-orange-600 text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full"
                    >
                      + Add New
                    </button>
                 </div>
                 
                 {loading ? (
                   <p className="text-sm text-gray-400 italic">Finding your services...</p>
                 ) : services.length > 0 ? (
                   <div className="grid grid-cols-2 gap-4">
                      {services.map(s => <ServiceCard key={s.id} service={s} />)}
                   </div>
                 ) : (
                   <div className="bg-white rounded-3xl p-8 text-center border border-dashed border-gray-200">
                      <p className="text-gray-400 text-sm font-medium mb-4">You haven't listed any services yet.</p>
                      <button onClick={() => navigate('/sell')} className="text-orange-500 font-black text-xs uppercase tracking-widest underline">Start Selling</button>
                   </div>
                 )}
              </div>

              {/* Install Instructions (moving here so it doesn't clutter the top) */}
              <div className="bg-blue-50 rounded-3xl p-6 border border-blue-100/50">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-white rounded-2xl flex items-center justify-center text-blue-600 shadow-sm">
                        <Download size={20} />
                    </div>
                    <h3 className="font-black text-gray-900 text-sm">Install PayBridge</h3>
                </div>
                <p className="text-blue-900/60 text-xs font-medium mb-4 leading-relaxed">
                    Get the full app experience directly on your home screen. No App Store needed.
                </p>
                <div className="space-y-3">
                    <div className="flex items-start gap-4">
                        <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5 text-blue-600">1</div>
                        <p className="text-xs font-bold text-blue-900/70">Tap the browser menu icon (top right or bottom center)</p>
                    </div>
                    <div className="flex items-start gap-4">
                        <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5 text-blue-600">2</div>
                        <p className="text-xs font-bold text-blue-900/70">Select "Add to Home Screen"</p>
                    </div>
                </div>
              </div>
           </motion.div>
        )}

        {activeTab === 'purchases' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
             <h3 className="font-black text-gray-900 uppercase text-[10px] tracking-widest">My Purchases</h3>
             {loading ? (
                <p className="text-sm text-gray-400">Loading orders...</p>
             ) : purchases.length > 0 ? (
                purchases.map(order => (
                  <div key={order.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                     <div className="flex justify-between items-start mb-3">
                        <div>
                           <h4 className="font-bold text-gray-900 leading-tight">{order.serviceTitle}</h4>
                           <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Seller: {order.sellerName}</p>
                        </div>
                        <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-full ${
                           order.status === OrderStatus.PAID ? 'bg-blue-50 text-blue-600' :
                           order.status === OrderStatus.DELIVERED ? 'bg-orange-50 text-orange-600' :
                           order.status === OrderStatus.COMPLETED ? 'bg-green-50 text-green-600' :
                           'bg-gray-50 text-gray-400'
                        }`}>
                           {order.status}
                        </span>
                     </div>
                     <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-gray-900">${order.amount.toFixed(2)}</span>
                        {order.status === OrderStatus.DELIVERED && (
                           <button 
                             onClick={() => updateOrderStatus(order.id, OrderStatus.COMPLETED)}
                             className="bg-green-500 text-white px-4 py-2 rounded-xl text-[10px] hover:bg-green-600"
                           >
                             Release Funds
                           </button>
                        )}
                        {order.status === OrderStatus.COMPLETED && (
                           <div className="flex items-center gap-1 text-green-600">
                              <CheckCircle size={14} />
                              <span>Order Processed</span>
                           </div>
                        )}
                     </div>
                  </div>
                ))
             ) : (
                <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-gray-200">
                   <ShoppingBag size={24} className="mx-auto mb-4 text-gray-200" />
                   <p className="text-sm text-gray-400 font-bold">No purchases yet</p>
                </div>
             )}
          </motion.div>
        )}

        {activeTab === 'sales' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
             <h3 className="font-black text-gray-900 uppercase text-[10px] tracking-widest">Global Sales</h3>
             {loading ? (
                <p className="text-sm text-gray-400">Loading sales...</p>
             ) : sales.length > 0 ? (
                sales.map(order => (
                  <div key={order.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                     <div className="flex justify-between items-start mb-3">
                        <div>
                           <h4 className="font-bold text-gray-900 leading-tight">{order.serviceTitle}</h4>
                           <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Buyer: {order.buyerName}</p>
                        </div>
                        <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-full ${
                           order.status === OrderStatus.PAID ? 'bg-blue-50 text-blue-600' :
                           order.status === OrderStatus.DELIVERED ? 'bg-orange-50 text-orange-600' :
                           order.status === OrderStatus.COMPLETED ? 'bg-green-50 text-green-600' :
                           'bg-gray-50 text-gray-400'
                        }`}>
                           {order.status}
                        </span>
                     </div>
                     <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-gray-900">${(order.amount).toFixed(2)}</span>
                        {order.status === OrderStatus.PAID && (
                           <button 
                             onClick={() => updateOrderStatus(order.id, OrderStatus.DELIVERED)}
                             className="bg-orange-500 text-white px-4 py-2 rounded-xl text-[10px] hover:bg-orange-600"
                           >
                             Mark Delivered
                           </button>
                        )}
                        {order.status === OrderStatus.DELIVERED && (
                           <span className="text-orange-500">Awaiting release</span>
                        )}
                        {order.status === OrderStatus.COMPLETED && (
                           <span className="text-green-600 flex items-center gap-1">
                              <Zap size={10} className="fill-green-600" /> Funds Released
                           </span>
                        )}
                     </div>
                  </div>
                ))
             ) : (
                <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-gray-200">
                   <Zap size={24} className="mx-auto mb-4 text-gray-200" />
                   <p className="text-sm text-gray-400 font-bold">No sales yet</p>
                </div>
             )}
          </motion.div>
        )}
      </div>

      <Paywall isOpen={isPaywallOpen} onClose={() => setIsPaywallOpen(false)} />
    </div>
  );
}
