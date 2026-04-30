import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Zap, Globe, Check, Star, X, Loader2 } from 'lucide-react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from './AuthContext';
import { handleFirestoreError, OperationType } from '../lib/utils';

interface PaywallProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Paywall({ isOpen, onClose }: PaywallProps) {
  const { profile } = useAuth();
  const [loading, setLoading] = useState(false);

  const plans = [
    {
      id: "starter",
      name: "Starter",
      price: "2",
      features: ["Up to 10 listings", "Standard support", "Universal Bridge (WA, TG, DC)"],
      isCurrent: !profile?.plan || profile?.plan === 'starter',
      accent: "gray"
    },
    {
      id: "standard",
      name: "Standard",
      price: "20",
      features: ["Unlimited listings", "Featured badge", "Priority support", "0% Commission", "Universal Bridge + AI Ads"],
      isCurrent: profile?.plan === 'standard',
      accent: "orange",
      popular: true
    }
  ];

  const handleUpgrade = async (planId: string) => {
    if (!profile) return;
    setLoading(true);
    try {
      await updateDoc(doc(db, 'profiles', profile.uid), {
        plan: planId,
        updatedAt: Date.now()
      });
      onClose();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'profiles');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-md z-[200] flex items-end sm:items-center justify-center p-0 sm:p-6"
        >
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            className="bg-white w-full sm:max-w-xl rounded-t-[40px] sm:rounded-[40px] p-8 pb-12 sm:pb-8 flex flex-col max-h-[90vh] overflow-y-auto no-scrollbar relative"
          >
            <button 
              onClick={onClose}
              className="absolute top-6 right-8 text-gray-400 hover:text-gray-600 p-2"
            >
              <X size={24} />
            </button>

            <div className="text-center mb-10 pt-4">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-100 rounded-2xl text-orange-600 mb-6 rotate-12">
                <Zap size={32} />
              </div>
              <h2 className="text-3xl font-black text-gray-900 tracking-tight leading-none mb-3">Scale your <br />services globally.</h2>
              <p className="text-gray-500 font-medium">Choose a plan that fits your growth.</p>
            </div>

            <div className="space-y-6">
              {plans.map((plan) => (
                <div 
                  key={plan.name}
                  className={`border-2 rounded-[32px] p-6 relative transition-all ${
                    plan.popular ? 'border-orange-500 bg-orange-50/50' : 'border-gray-100 hover:border-gray-200'
                  }`}
                >
                  {plan.popular && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-orange-500 text-white text-[10px] font-black uppercase px-3 py-1 rounded-full tracking-widest shadow-lg shadow-orange-500/20">
                      Most Popular
                    </span>
                  )}
                  
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h3 className="font-black text-gray-900 text-lg">{plan.name}</h3>
                      <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">Plan</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-black text-gray-900">${plan.price}<span className="text-xs text-gray-400 font-bold">/mo</span></p>
                    </div>
                  </div>

                  <ul className="space-y-3 mb-8">
                    {plan.features.map(f => (
                      <li key={f} className="flex items-center gap-3 text-sm font-medium text-gray-600">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center ${plan.popular ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-400'}`}>
                          <Check size={12} />
                        </div>
                        {f}
                      </li>
                    ))}
                  </ul>

                  <button 
                    onClick={() => !plan.isCurrent && handleUpgrade(plan.id)}
                    disabled={loading || plan.isCurrent}
                    className={`w-full h-14 rounded-2xl font-black transition-all flex items-center justify-center gap-2 ${
                      plan.isCurrent 
                        ? 'bg-gray-100 text-gray-400 cursor-default' 
                        : 'bg-orange-500 text-white shadow-xl shadow-orange-500/30 active:scale-95'
                    }`}
                  >
                    {loading ? <Loader2 className="animate-spin" /> : (plan.isCurrent ? 'Current Plan' : 'Upgrade Now')}
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-8 text-center">
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest flex items-center justify-center gap-2">
                <Shield size={12} />
                Secure payments by PayBridge Escrow
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
