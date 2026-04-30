import React, { useState, useEffect } from 'react';
import { collection, query, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { ServiceListing, UserProfile } from '../types';
import Header from '../components/Header';
import { useAuth } from '../components/AuthContext';
import { Shield, Trash2, CheckCircle, XCircle, Users, Package } from 'lucide-react';

export default function Admin() {
  const { profile } = useAuth();
  const [services, setServices] = useState<ServiceListing[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'services' | 'users'>('services');

  useEffect(() => {
    async function fetchData() {
      if (!profile?.isAdmin) {
        setLoading(false);
        return;
      }
      
      const servicesSnap = await getDocs(collection(db, 'services'));
      const usersSnap = await getDocs(collection(db, 'profiles'));
      
      setServices(servicesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as ServiceListing)));
      setUsers(usersSnap.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfile)));
      setLoading(false);
    }
    fetchData();
  }, [profile]);

  const handleStatusUpdate = async (id: string, status: 'active' | 'removed') => {
    await updateDoc(doc(db, 'services', id), { status });
    setServices(services.map(s => s.id === id ? { ...s, status } : s));
  };

  const handleDeleteUser = async (uid: string) => {
    if (confirm('Delete this user?')) {
      await deleteDoc(doc(db, 'profiles', uid));
      setUsers(users.filter(u => u.uid !== uid));
    }
  };

  if (!profile || !profile.isAdmin) {
    return <div className="p-12 text-center text-gray-400 font-bold">Unauthorized. Admins only.</div>;
  }

  return (
    <div className="pb-32 bg-gray-50 min-h-screen">
      <Header title="Control Center" />
      
      <div className="px-6 py-6">
        <div className="flex gap-4 p-1 bg-white rounded-2xl mb-8 shadow-sm border border-gray-100">
           <button 
             onClick={() => setTab('services')}
             className={`flex-1 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${tab === 'services' ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20' : 'text-gray-400'}`}
           >
             <Package size={14} />
             Services ({services.length})
           </button>
           <button 
             onClick={() => setTab('users')}
             className={`flex-1 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${tab === 'users' ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20' : 'text-gray-400'}`}
           >
             <Users size={14} />
             Users ({users.length})
           </button>
        </div>

        {loading ? (
          <p className="text-center py-12 text-gray-400 font-bold uppercase text-[10px] tracking-widest">Compiling Database...</p>
        ) : (
          <div className="space-y-4">
            {tab === 'services' ? (
              services.map(s => (
                <div key={s.id} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                   <div className="w-12 h-12 bg-gray-50 rounded-xl items-center justify-center hidden sm:flex">
                     <span className="font-bold text-gray-300 uppercase">{s.title[0]}</span>
                   </div>
                   <div className="flex-1 min-w-0">
                      <p className="font-bold text-gray-900 truncate text-sm">{s.title}</p>
                      <p className="text-[10px] text-orange-500 font-bold uppercase tracking-widest">${s.price} • {s.category}</p>
                   </div>
                   <div className="flex gap-2">
                     {s.status === 'active' ? (
                       <button onClick={() => handleStatusUpdate(s.id, 'removed')} className="p-2 text-red-500 bg-red-50 rounded-lg"><XCircle size={18} /></button>
                     ) : (
                       <button onClick={() => handleStatusUpdate(s.id, 'active')} className="p-2 text-green-500 bg-green-50 rounded-lg"><CheckCircle size={18} /></button>
                     )}
                   </div>
                </div>
              ))
            ) : (
              users.map(u => (
                <div key={u.uid} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                   <img src={u.photoURL} alt={u.displayName} className="w-10 h-10 rounded-full" />
                   <div className="flex-1 min-w-0">
                      <p className="font-bold text-gray-900 truncate text-sm">{u.displayName}</p>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{u.email}</p>
                   </div>
                   <button onClick={() => handleDeleteUser(u.uid)} className="p-2 text-red-500 bg-red-50 rounded-lg"><Trash2 size={18} /></button>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
