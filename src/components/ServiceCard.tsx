import React from 'react';
import { motion } from 'motion/react';
import { Star, Clock } from 'lucide-react';
import { ServiceListing } from '../types';
import { Link } from 'react-router-dom';

interface ServiceCardProps {
  service: ServiceListing;
  key?: string | number;
}

export default function ServiceCard({ service }: ServiceCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm flex flex-col h-full"
    >
      <Link to={`/service/${service.id}`} className="flex-1">
        <div className="relative aspect-[4/3] bg-gray-50 flex items-center justify-center p-4">
          {service.isFeatured && (
            <span className="absolute top-3 left-3 bg-orange-500 text-white text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider z-10">
              Featured
            </span>
          )}
          <div className="text-center">
             <div className="w-16 h-16 bg-blue-50 rounded-full mx-auto mb-2 flex items-center justify-center">
                <span className="text-2xl font-bold text-blue-600 capitalize">
                  {service.title.charAt(0)}
                </span>
             </div>
             <p className="text-[10px] text-gray-400 font-medium uppercase tracking-widest">{service.category}</p>
          </div>
        </div>
        
        <div className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <img 
              src={service.sellerPhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${service.sellerId}`} 
              alt={service.sellerName}
              className="w-5 h-5 rounded-full object-cover"
            />
            <span className="text-xs text-gray-500 font-medium truncate max-w-[100px]">{service.sellerName}</span>
          </div>
          
          <h3 className="font-semibold text-gray-900 line-clamp-2 leading-tight mb-2 h-10">
            {service.title}
          </h3>
          
          <div className="flex items-center justify-between text-xs text-gray-400">
            <div className="flex items-center gap-1">
              <Star size={12} className="text-yellow-400 fill-yellow-400" />
              <span className="font-semibold text-gray-700">{service.rating.toFixed(1)}</span>
              <span>({service.reviewCount})</span>
            </div>
            <div className="flex items-center gap-1 font-medium">
              <Clock size={12} />
              <span>{service.deliveryTime}</span>
            </div>
          </div>
        </div>
      </Link>
      
      <div className="p-4 pt-0 mt-auto border-t border-gray-50 flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Starts at</span>
          <span className="text-lg font-bold text-gray-900">${service.price}</span>
        </div>
        <button className="bg-orange-50 text-orange-600 text-xs font-bold px-3 py-2 rounded-lg hover:bg-orange-100 transition-colors">
          View Detail
        </button>
      </div>
    </motion.div>
  );
}
