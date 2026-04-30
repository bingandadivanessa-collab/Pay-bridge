import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/utils';
import { ServiceListing, ServiceCategory } from '../types';
import ServiceCard from '../components/ServiceCard';
import Header from '../components/Header';
import { Search as SearchIcon, SlidersHorizontal, ArrowUpRight } from 'lucide-react';

export default function Search() {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<ServiceListing[]>([]);
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState<ServiceCategory | 'All'>('All');

  const handleSearch = async () => {
    if (!searchTerm.trim() && category === 'All') return;
    setLoading(true);
    try {
      const q = query(
        collection(db, 'services'),
        where('status', '==', 'active'),
        limit(50)
      );
      const snap = await getDocs(q);
      let data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as ServiceListing));
      
      // Client-side filtering for demo purposes (Firestore doesn't support easy full-text search without 3rd party)
      if (searchTerm.trim()) {
        const lowerTerm = searchTerm.toLowerCase();
        data = data.filter(s => 
          s.title.toLowerCase().includes(lowerTerm) || 
          s.description.toLowerCase().includes(lowerTerm)
        );
      }
      
      if (category !== 'All') {
        data = data.filter(s => s.category === category);
      }
      
      setResults(data);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'services');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      handleSearch();
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, category]);

  return (
    <div className="pb-32 bg-white min-h-screen">
      <Header title="Discovery" />
      
      <div className="px-6 py-4">
        <div className="bg-gray-50 rounded-3xl p-6 mb-8">
           <h2 className="text-2xl font-black text-gray-900 mb-6 tracking-tight">Find exactly <br />what you need.</h2>
           
           <div className="space-y-4">
             <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                  <SearchIcon size={20} />
                </div>
                <input 
                  type="text" 
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  placeholder="Service, skill, or keyword..." 
                  className="w-full bg-white border border-gray-100 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold text-gray-900 focus:ring-2 focus:ring-orange-500/20 transition-all shadow-sm"
                />
             </div>

             <div className="flex gap-2">
                <div className="flex-1 relative">
                   <select 
                     value={category}
                     onChange={e => setCategory(e.target.value as any)}
                     className="w-full bg-white border border-gray-100 rounded-2xl py-3 px-4 text-xs font-black text-gray-700 appearance-none focus:ring-2 focus:ring-orange-500/20 shadow-sm"
                   >
                     <option value="All">All Categories</option>
                     {Object.values(ServiceCategory).map(cat => (
                       <option key={cat} value={cat}>{cat}</option>
                     ))}
                   </select>
                   <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-gray-400">
                      <SlidersHorizontal size={14} />
                   </div>
                </div>
             </div>
           </div>
        </div>

        <div>
           {loading ? (
             <div className="flex flex-col items-center justify-center p-12 py-24">
                <div className="w-12 h-12 border-4 border-orange-500/20 border-t-orange-500 rounded-full animate-spin mb-4" />
                <p className="text-gray-400 font-black text-xs uppercase tracking-widest">Searching Universe...</p>
             </div>
           ) : results.length > 0 ? (
             <div className="grid grid-cols-2 gap-4">
               {results.map(s => <ServiceCard key={s.id} service={s} />)}
             </div>
           ) : (searchTerm || category !== 'All') ? (
             <div className="text-center p-12 py-24">
                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-200">
                   <SearchIcon size={40} />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No results found</h3>
                <p className="text-gray-400 text-sm font-medium">Try broadening your search criteria.</p>
             </div>
           ) : (
             <div className="space-y-6">
                <h3 className="font-black text-[10px] text-gray-400 uppercase tracking-[0.2em] px-1">Popular Searches</h3>
                <div className="flex flex-wrap gap-2">
                   {['Logo Design', 'Writing', 'Web App', 'Social Media', 'Local Delivery'].map(tag => (
                     <button 
                       key={tag}
                       onClick={() => setSearchTerm(tag)}
                       className="bg-gray-100 px-4 py-2.5 rounded-2xl text-xs font-bold text-gray-700 flex items-center gap-2 hover:bg-orange-500 hover:text-white transition-all"
                     >
                        {tag}
                        <ArrowUpRight size={14} />
                     </button>
                   ))}
                </div>
             </div>
           )}
        </div>
      </div>
    </div>
  );
}
