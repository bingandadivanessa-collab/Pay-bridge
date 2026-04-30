import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Search, PlusCircle, User } from 'lucide-react';

export default function Navigation() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-3 pb-6 flex justify-between items-center z-50">
      <NavLink
        to="/"
        className={({ isActive }) =>
          `flex flex-col items-center gap-1 ${isActive ? 'text-orange-500' : 'text-gray-400'}`
        }
      >
        <Home size={24} />
        <span className="text-xs font-medium">Home</span>
      </NavLink>
      
      <NavLink
        to="/search"
        className={({ isActive }) =>
          `flex flex-col items-center gap-1 ${isActive ? 'text-orange-500' : 'text-gray-400'}`
        }
      >
        <Search size={24} />
        <span className="text-xs font-medium">Search</span>
      </NavLink>
      
      <NavLink
        to="/sell"
        className={({ isActive }) =>
          `flex flex-col items-center gap-1 ${isActive ? 'text-orange-500' : 'text-gray-400'}`
        }
      >
        <PlusCircle size={24} />
        <span className="text-xs font-medium">Sell</span>
      </NavLink>
      
      <NavLink
        to="/profile"
        className={({ isActive }) =>
          `flex flex-col items-center gap-1 ${isActive ? 'text-orange-500' : 'text-gray-400'}`
        }
      >
        <User size={24} />
        <span className="text-xs font-medium">Profile</span>
      </NavLink>
    </nav>
  );
}
