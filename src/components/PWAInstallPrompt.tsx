import React, { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isInIframe, setIsInIframe] = useState(false);

  useEffect(() => {
    // Detect if we are in an iframe
    const inIframe = window.self !== window.top;
    setIsInIframe(inIframe);

    const handler = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsVisible(true);
    };

    window.addEventListener('beforeinstallprompt', handler);

    // Check if app is already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
       setIsVisible(false);
    }

    // Even if we don't have the event, in dev/iframe we might want to remind the user
    if (inIframe) {
      const timer = setTimeout(() => setIsVisible(true), 10000); // Wait 10s to show reminder
      return () => {
        window.removeEventListener('beforeinstallprompt', handler);
        clearTimeout(timer);
      };
    }

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = async () => {
    if (isInIframe) {
      // In an iframe, we can't trigger the native prompt
      window.open(window.location.href, '_blank');
      return;
    }

    if (!deferredPrompt) return;

    // Show the prompt
    deferredPrompt.prompt();
    // Wait for the user to respond to the prompt
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`User response to the install prompt: ${outcome}`);
    
    // We've used the prompt, and can't use it again, throw it away
    setDeferredPrompt(null);
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        className="fixed bottom-24 left-4 right-4 bg-white border border-gray-100 rounded-[28px] p-5 shadow-[0_20px_50px_rgba(0,0,0,0.15)] z-[100] flex items-center justify-between gap-4"
      >
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-black rounded-[18px] flex items-center justify-center text-white shrink-0 shadow-lg">
            <Download size={28} className="text-orange-500" />
          </div>
          <div>
            <h4 className="text-gray-900 font-black text-base leading-tight">PayBridge</h4>
            <p className="text-gray-500 text-xs font-medium">
              {isInIframe ? "Open in new window to install as app" : "Add to home screen for a better experience"}
            </p>
          </div>
        </div>
        
        <div className="flex flex-col gap-1">
          <button 
            onClick={handleInstallClick}
            className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2.5 rounded-full font-black text-sm transition-all active:scale-95 whitespace-nowrap shadow-md shadow-orange-500/20"
          >
            {isInIframe ? "Open App" : "Install"}
          </button>
          <button 
            onClick={() => setIsVisible(false)}
            className="text-gray-400 font-bold text-[10px] uppercase tracking-widest text-center py-1"
          >
            Not now
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
