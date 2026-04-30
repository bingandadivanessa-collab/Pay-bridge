import React from 'react';
import { motion } from 'motion/react';
import { Zap, ArrowRight, Shield, Globe } from 'lucide-react';

interface OnboardingProps {
  onComplete: () => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-white z-[300] flex flex-col px-8 py-12 overflow-hidden"
    >
      <div className="flex-1 flex flex-col justify-center items-center text-center">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, type: "spring" }}
          className="w-32 h-32 bg-gradient-to-br from-orange-500 to-orange-600 rounded-[40px] flex items-center justify-center mb-12 shadow-2xl shadow-orange-500/40 rotate-12 relative"
        >
          <Zap size={64} className="text-white fill-white" />
          <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-white rounded-2xl shadow-lg flex items-center justify-center">
             <Globe size={24} className="text-blue-600" />
          </div>
        </motion.div>

        <motion.div
           initial={{ y: 20, opacity: 0 }}
           animate={{ y: 0, opacity: 1 }}
           transition={{ delay: 0.2 }}
           className="space-y-4"
        >
          <h1 className="text-5xl font-black text-gray-900 tracking-tighter leading-[0.9]">
            PayBridge
          </h1>
          <div className="flex items-center justify-center gap-2">
            <span className="text-orange-500 font-black text-sm uppercase tracking-[0.3em]">Sell</span>
            <span className="text-gray-300">•</span>
            <span className="text-orange-500 font-black text-sm uppercase tracking-[0.3em]">Get Paid</span>
            <span className="text-gray-300">•</span>
            <span className="text-orange-500 font-black text-sm uppercase tracking-[0.3em]">Grow</span>
          </div>
          
          <p className="text-gray-400 font-medium text-lg max-w-[280px] pt-4 leading-snug mx-auto">
            The simplest way to sell services globally via Universal Bridge (WA, TG, DC).
          </p>
          <div className="flex gap-4 mb-2">
            <span className="text-orange-500 font-black text-xs uppercase tracking-widest bg-orange-50 px-3 py-1 rounded-full">Plans from $2</span>
          </div>
        </motion.div>
      </div>

      <motion.div 
         initial={{ y: 100 }}
         animate={{ y: 0 }}
         transition={{ delay: 0.5 }}
         className="space-y-6"
      >
        <div className="flex items-center justify-center gap-6 text-gray-300">
           <Shield size={20} />
           <Globe size={20} />
           <Zap size={20} />
        </div>

        <button 
          onClick={onComplete}
          className="w-full bg-gray-900 text-white font-black h-20 rounded-[32px] flex items-center justify-center gap-4 shadow-2xl active:scale-95 transition-all text-xl"
        >
          Get Started
          <ArrowRight size={24} />
        </button>
        
        <p className="text-center text-[10px] text-gray-300 font-bold uppercase tracking-widest">
          No credit card required to start
        </p>
      </motion.div>

      {/* Background Decor */}
      <div className="absolute -top-24 -left-24 w-64 h-64 bg-orange-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 -right-24 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
    </motion.div>
  );
}
