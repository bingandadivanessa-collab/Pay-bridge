import React from 'react';
import { useAuth } from '../components/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { Globe, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

export default function Login() {
  const { signIn, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  React.useEffect(() => {
    if (user) {
      const from = (location.state as any)?.from?.pathname || "/";
      navigate(from, { replace: true });
    }
  }, [user, navigate, location]);

  const handleSignIn = async () => {
    try {
      await signIn();
    } catch (error) {
      console.error("Sign in failed", error);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col px-8 pt-24 pb-12 overflow-hidden">
      <div className="flex-1">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <div className="w-20 h-20 bg-orange-500 rounded-3xl flex items-center justify-center mb-8 shadow-2xl shadow-orange-500/40 rotate-12">
            <Globe size={40} className="text-white" />
          </div>
          <h1 className="text-5xl font-black text-gray-900 tracking-tighter leading-none mb-4">
            Connect <br />
            & Bridge.
          </h1>
          <p className="text-gray-400 font-medium text-lg max-w-[240px] leading-snug">
            The global gateway for micro-services and easy payments.
          </p>
        </motion.div>

        <motion.div 
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           transition={{ delay: 0.2 }}
           className="space-y-4"
        >
          <button 
            onClick={handleSignIn}
            className="w-full bg-gray-900 text-white font-black h-16 rounded-3xl flex items-center justify-center gap-3 shadow-2xl active:scale-95 transition-all"
          >
            <img src="https://www.google.com/favicon.ico" className="w-5 h-5 invert" alt="Google" />
            Sign In with Google
          </button>
          
          <button 
            onClick={() => navigate('/')}
            className="w-full h-16 rounded-3xl font-black text-gray-400 flex items-center justify-center gap-2 hover:bg-gray-50 group"
          >
            Continue as Guest
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </motion.div>
      </div>

      <div className="text-center">
        <p className="text-[10px] text-gray-300 uppercase font-bold tracking-[0.2em]">
          Powered by PayBridge Global
        </p>
      </div>

      {/* Decorative blobs */}
      <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-orange-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 -left-24 w-48 h-48 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
    </div>
  );
}
