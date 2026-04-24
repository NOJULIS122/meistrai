import React from 'react';
import { Star, MapPin, Clock } from 'lucide-react';
import { Worker } from '../types';

interface WorkerCardProps {
  worker: Worker;
  onClick: (worker: Worker) => void;
}

export const WorkerCard: React.FC<WorkerCardProps> = ({ worker, onClick }) => {
  return (
    <div 
      onClick={() => onClick(worker)}
      class="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow cursor-pointer group flex flex-col h-full"
    >
      <div class="p-5 flex-grow">
        <div class="flex items-start justify-between mb-4">
          <div class="flex items-center space-x-4">
            <img 
              src={worker.avatarUrl} 
              alt={worker.name} 
              class="w-16 h-16 rounded-full object-cover border-2 border-slate-100"
            />
            <div>
              <h3 class="text-lg font-semibold text-slate-900 group-hover:text-brand-600 transition-colors flex items-center gap-1">
                {worker.name}
              </h3>
              <p class="text-sm font-medium text-brand-600">{worker.trade}</p>
            </div>
          </div>
          <div class="text-right">
            <div class="flex items-center justify-end space-x-1 text-amber-500">
              <Star class="w-4 h-4 fill-current" />
              <span class="font-bold text-slate-700">{worker.rating.toFixed(1)}</span>
            </div>
            <p class="text-xs text-slate-500 mt-1">({worker.reviewCount} atsiliepimai)</p>
          </div>
        </div>
        
        <p class="text-slate-600 text-sm line-clamp-3 mb-4">
          {worker.description}
        </p>
        
        <div class="flex flex-wrap gap-2 mt-auto">
          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
            {worker.experienceYears} m. patirtis
          </span>
          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
            €{worker.hourlyRate}/val.
          </span>
          <span class={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            worker.availability === 'Laisvas dabar' ? 'bg-green-100 text-green-800' : 
            worker.availability === 'Laisvas kitą savaitę' ? 'bg-blue-100 text-blue-800' : 
            'bg-amber-100 text-amber-800'
          }`}>
            <Clock class="w-3 h-3 mr-1" />
            {worker.availability}
          </span>
        </div>
      </div>
      <div class="bg-slate-50 px-5 py-3 border-t border-slate-100 flex justify-between items-center">
        <span class="text-sm text-slate-500 flex items-center">
          <MapPin class="w-4 h-4 mr-1" /> {worker.city}
        </span>
        <button class="text-sm font-medium text-brand-600 hover:text-brand-700">
          Žiūrėti profilį &rarr;
        </button>
      </div>
    </div>
  );
};
