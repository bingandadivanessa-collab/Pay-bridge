import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, addDoc, collection } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { ServiceListing, PaymentMethod, Order, OrderStatus } from '../types';
import { handleFirestoreError, OperationType } from '../lib/utils';
import Header from '../components/Header';
import { Star, Clock, Globe, MessageCircle, ShieldCheck, Mail, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../components/AuthContext';

export default function ServiceDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const [service, setService] = useState<ServiceListing | null>(null);
  const [loading, setLoading] = useState(true);
  const [showPayment, setShowPayment] = useState(false);
  const [isPaid, setIsPaid] = useState(false);

  useEffect(() => {
    async function fetchService() {
      if (!id) return;
      const ref = doc(db, 'services', id);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        setService({ id: snap.id, ...snap.data() } as ServiceListing);
      }
      setLoading(false);
    }
    fetchService();
  }, [id]);

  if (loading) return <div className="p-12 text-center font-medium text-gray-400">Loading...</div>;
  if (!service) return <div className="p-12 text-center font-medium text-gray-400">Service not found</div>;

  const [showContactOptions, setShowContactOptions] = useState(false);

  const handleWhatsAppOrder = () => {
    const message = `Hi, I want to order your service: ${service.title}`;
    const url = `https://wa.me/${service.sellerPhone.replace(/\+/g, '')}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const handleTelegramOrder = () => {
    if (!service.sellerTelegram) return;
    const username = service.sellerTelegram.replace('@', '');
    window.open(`https://t.me/${username}`, '_blank');
  };

  const handleEmailOrder = () => {
    const subject = encodeURIComponent(`Order for ${service.title}`);
    const body = encodeURIComponent(`Hi, I'm interested in your service: ${service.title}`);
    window.open(`mailto:${service.sellerEmail}?subject=${subject}&body=${body}`, '_blank');
  };

  const handleDiscordOrder = () => {
    if (!service.sellerDiscord) return;
    // Discord doesn't have a direct dm link like WA/TG, so we copy the username or just show it
    navigator.clipboard.writeText(service.sellerDiscord);
    alert(`Discord ID copied to clipboard: ${service.sellerDiscord}. Add them to start the conversation!`);
  };

  const handlePayment = async (method: PaymentMethod) => {
    if (!profile || !service) return;
    setLoading(true);
    
    const ordersPath = 'orders';
    try {
      const orderData: Omit<Order, 'id'> = {
        serviceId: service.id,
        serviceTitle: service.title,
        serviceCategory: service.category,
        sellerId: service.sellerId,
        sellerName: service.sellerName,
        buyerId: profile.uid,
        buyerName: profile.displayName,
        amount: service.price,
        totalAmount: service.price * 1.1,
        commission: service.price * 0.1,
        status: OrderStatus.PAID,
        paymentMethod: method,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      
      await addDoc(collection(db, ordersPath), orderData);
      setIsPaid(true);
      setTimeout(() => {
        setShowPayment(false);
        navigate('/profile');
      }, 2000);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, ordersPath);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pb-32 bg-gray-50 min-h-screen">
      <Header title="Service Details" showBack onBack={() => navigate(-1)} />
      
      <div className="aspect-video bg-blue-50 flex items-center justify-center p-12">
         <div className="text-center">
            <div className="w-24 h-24 bg-blue-100 rounded-full mx-auto mb-4 flex items-center justify-center">
               <span className="text-4xl font-bold text-blue-600 uppercase">{service.title.charAt(0)}</span>
            </div>
            <span className="bg-blue-600 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest">{service.category}</span>
         </div>
      </div>

      <div className="px-6 -mt-6">
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 relative z-10">
          <div className="flex items-center justify-between mb-4">
             <div className="flex items-center gap-1 text-orange-500">
               <Star size={16} fill="currentColor" />
               <span className="font-bold">{service.rating}</span>
               <span className="text-gray-400 text-xs font-normal">({service.reviewCount} reviews)</span>
             </div>
             <span className="text-2xl font-bold text-gray-900">${service.price}</span>
          </div>
          
          <h1 className="text-xl font-bold text-gray-900 mb-4 leading-tight">{service.title}</h1>
          
          <div className="flex items-center gap-4 py-4 border-y border-gray-50 mb-6 font-medium text-xs text-gray-500">
             <div className="flex items-center gap-1">
               <Clock size={16} className="text-gray-400" />
               <span>{service.deliveryTime} Delivery</span>
             </div>
             <div className="flex items-center gap-1">
               <Globe size={16} className="text-gray-400" />
               <span>Global Delivery</span>
             </div>
          </div>

          <p className="text-gray-600 leading-relaxed text-sm mb-6">
            {service.description}
          </p>

          <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
             <img 
               src={service.sellerPhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${service.sellerId}`} 
               alt={service.sellerName}
               className="w-12 h-12 rounded-full border-2 border-white shadow-sm"
             />
             <div className="flex-1">
                <p className="font-bold text-gray-900 text-sm">{service.sellerName}</p>
                <p className="text-[10px] text-gray-400 uppercase font-bold tracking-widest">Active Seller</p>
             </div>
             <button className="bg-white px-4 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-700">View Profile</button>
          </div>
        </div>
      </div>

      {/* Sticky Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-4 flex gap-3 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] z-40 pb-10">
        <button 
          onClick={() => setShowContactOptions(true)}
          className="flex-1 bg-black text-white font-bold h-14 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-black/20 active:scale-95 transition-transform"
        >
          <Globe size={20} className="text-orange-500" />
          Connect to Order
        </button>
        <button 
          onClick={() => setShowPayment(true)}
          className="w-14 h-14 bg-orange-500 text-white flex items-center justify-center rounded-2xl shadow-lg shadow-orange-500/20 active:scale-95 transition-transform"
        >
          <ShieldCheck size={24} />
        </button>
      </div>

      {/* Contact Options Modal */}
      <AnimatePresence>
        {showContactOptions && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[150] flex items-end sm:items-center justify-center"
          >
            <motion.div 
              initial={{ y: 100 }}
              animate={{ y: 0 }}
              exit={{ y: 100 }}
              className="bg-white w-full sm:max-w-md rounded-t-[40px] sm:rounded-[40px] p-8 pb-12 sm:pb-8 flex flex-col"
            >
               <div className="w-12 h-1 bg-gray-100 rounded-full mx-auto mb-8 sm:hidden" />
               <h3 className="text-2xl font-black text-gray-900 mb-2">Order Globally</h3>
               <p className="text-gray-500 text-sm mb-8 font-medium">Choose your preferred platform to connect with {service.sellerName}.</p>
               
               <div className="space-y-3">
                  <button 
                    onClick={handleWhatsAppOrder}
                    className="w-full flex items-center gap-4 p-5 rounded-2xl bg-green-50 text-green-700 font-bold hover:bg-green-100 transition-colors"
                  >
                     <div className="w-10 h-10 bg-green-500 rounded-xl flex items-center justify-center text-white">
                        <MessageCircle size={24} />
                     </div>
                     <div className="text-left">
                        <p className="text-sm">WhatsApp</p>
                        <p className="text-[10px] opacity-60">Instant Messaging</p>
                     </div>
                  </button>

                  <button 
                    onClick={handleTelegramOrder}
                    disabled={!service.sellerTelegram}
                    className="w-full flex items-center gap-4 p-5 rounded-2xl bg-sky-50 text-sky-700 font-bold hover:bg-sky-100 transition-colors disabled:opacity-50"
                  >
                     <div className="w-10 h-10 bg-sky-500 rounded-xl flex items-center justify-center text-white">
                        <Send size={24} />
                     </div>
                     <div className="text-left">
                        <p className="text-sm">Telegram</p>
                        <p className="text-[10px] opacity-60">{service.sellerTelegram || 'Not provided'}</p>
                     </div>
                  </button>

                  <button 
                    onClick={handleDiscordOrder}
                    disabled={!service.sellerDiscord}
                    className="w-full flex items-center gap-4 p-5 rounded-2xl bg-indigo-50 text-indigo-700 font-bold hover:bg-indigo-100 transition-colors disabled:opacity-50"
                  >
                     <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center text-white">
                        <Globe size={24} />
                     </div>
                     <div className="text-left">
                        <p className="text-sm">Discord</p>
                        <p className="text-[10px] opacity-60">{service.sellerDiscord || 'Not provided'}</p>
                     </div>
                  </button>

                  <button 
                    onClick={handleEmailOrder}
                    className="w-full flex items-center gap-4 p-5 rounded-2xl bg-gray-50 text-gray-700 font-bold hover:bg-gray-100 transition-colors"
                  >
                     <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center text-white">
                        <Mail size={24} />
                     </div>
                     <div className="text-left">
                        <p className="text-sm">Email</p>
                        <p className="text-[10px] opacity-60">Verified Business Mail</p>
                     </div>
                  </button>
               </div>

               <button 
                onClick={() => setShowContactOptions(false)}
                className="mt-6 w-full h-14 rounded-2xl font-black text-gray-400 hover:text-gray-900 transition-colors"
               >
                 Close
               </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Payment Simulation Modal */}
      <AnimatePresence>
        {showPayment && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-end sm:items-center justify-center"
          >
            <motion.div 
              initial={{ y: 100 }}
              animate={{ y: 0 }}
              exit={{ y: 100 }}
              className="bg-white w-full sm:max-w-md rounded-t-[40px] sm:rounded-[40px] p-8 pb-12 sm:pb-8 flex flex-col"
            >
               <div className="w-12 h-1 bg-gray-100 rounded-full mx-auto mb-8 sm:hidden" />
               
               {isPaid ? (
                 <div className="py-12 text-center">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 text-green-500">
                       <ShieldCheck size={40} />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Payment Successful!</h3>
                    <p className="text-gray-500">Your order has been confirmed.</p>
                 </div>
               ) : (
                 <>
                   <h3 className="text-2xl font-bold text-gray-900 mb-2">Secure Payment</h3>
                   <p className="text-gray-500 text-sm mb-8 font-medium">Choose your preferred payment method.</p>
                   
                   <div className="space-y-4 mb-8">
                      {Object.values(PaymentMethod).map(method => (
                        <button 
                          key={method}
                          onClick={() => handlePayment(method)}
                          className="w-full flex items-center justify-between p-4 rounded-2xl border border-gray-100 hover:border-orange-500 hover:bg-orange-50 group transition-all"
                        >
                           <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-full bg-gray-50 group-hover:bg-white flex items-center justify-center">
                                 <div className="w-4 h-4 rounded-full border-2 border-gray-300 group-hover:border-orange-500 transition-colors" />
                              </div>
                              <span className="font-bold text-gray-700 group-hover:text-orange-600">{method}</span>
                           </div>
                           <span className="text-xs font-bold text-gray-400 group-hover:text-orange-400 uppercase tracking-widest">Pay Now</span>
                        </button>
                      ))}
                   </div>
                   
                   <div className="bg-gray-50 p-6 rounded-2xl mb-8">
                      <div className="flex justify-between items-center mb-2">
                         <span className="text-gray-500 font-medium">Service Fee</span>
                         <span className="text-gray-900 font-bold">${service.price}</span>
                      </div>
                      <div className="flex justify-between items-center mb-4 text-xs">
                         <span className="text-gray-400">Commission (10%)</span>
                         <span className="text-gray-400">${(service.price * 0.1).toFixed(2)}</span>
                      </div>
                      <div className="border-t border-gray-200 pt-4 flex justify-between items-center">
                         <span className="font-bold text-gray-900">Total</span>
                         <span className="text-xl font-black text-orange-500">${(service.price * 1.1).toFixed(2)}</span>
                      </div>
                   </div>

                   <div className="flex gap-4">
                      <button 
                        onClick={() => setShowPayment(false)}
                        className="w-full h-14 rounded-2xl font-bold text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        Cancel
                      </button>
                   </div>
                 </>
               )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
