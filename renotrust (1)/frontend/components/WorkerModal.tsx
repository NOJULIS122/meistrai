import React, { useState } from 'react';
import { X, Star, Calendar as CalendarIcon, MessageSquare, Phone, Mail } from 'lucide-react';
import { Worker } from '../types';
import { SchedulePicker } from './SchedulePicker';

interface WorkerModalProps {
  worker: Worker;
  isAuthenticated: boolean;
  onAuthRequired: () => void;
  onClose: () => void;
  onMessage: (workerId: string) => void;
}

export const WorkerModal: React.FC<WorkerModalProps> = ({ worker, isAuthenticated, onAuthRequired, onClose, onMessage }) => {
  const [showContactInfo, setShowContactInfo] = useState(false);

  const handleContactClick = () => {
    if (!isAuthenticated) {
      onAuthRequired();
      return;
    }
    setShowContactInfo(true);
  };

  const handleMessageClick = () => {
    if (!isAuthenticated) {
      onAuthRequired();
      return;
    }
    onClose();
    onMessage(worker.id);
  };

  return (
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <div class="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}></div>
      
      <div class="relative bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div class="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 class="text-xl font-semibold text-slate-800">Meistro profilis</h2>
          <button onClick={onClose} class="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
            <X class="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div class="flex-1 overflow-y-auto p-6">
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column: Info & Portfolio */}
            <div class="lg:col-span-2 space-y-8">
              {/* Profile Header */}
              <div class="flex flex-col sm:flex-row items-start gap-6">
                <img src={worker.avatarUrl} alt={worker.name} class="w-24 h-24 rounded-full object-cover border-4 border-white shadow-md" />
                <div class="flex-1">
                  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h1 class="text-2xl font-bold text-slate-900 flex items-center gap-2">
                        {worker.name}
                      </h1>
                      <p class="text-lg text-brand-600 font-medium mt-1">{worker.trade}</p>
                    </div>
                  </div>
                  
                  <div class="flex flex-wrap items-center gap-4 mt-3 text-sm text-slate-600">
                    <span class="flex items-center text-amber-500 font-medium">
                      <Star class="w-4 h-4 fill-current mr-1" /> {worker.rating.toFixed(1)} ({worker.reviewCount} atsiliepimai)
                    </span>
                    <span class="hidden sm:inline">•</span>
                    <span>{worker.experienceYears} metų patirtis</span>
                    <span class="hidden sm:inline">•</span>
                    <span>€{worker.hourlyRate}/val.</span>
                  </div>
                </div>
              </div>

              {/* About */}
              <div>
                <h3 class="text-lg font-semibold text-slate-900 mb-2">Apie</h3>
                <p class="text-slate-600 leading-relaxed">{worker.description}</p>
              </div>

              {/* Portfolio */}
              {worker.portfolioImages.length > 0 && (
                <div>
                  <h3 class="text-lg font-semibold text-slate-900 mb-3">Naujausi darbai</h3>
                  <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {worker.portfolioImages.map((img, idx) => (
                      <img key={idx} src={img} alt={`Portfolio ${idx + 1}`} class="w-full h-32 object-cover rounded-lg shadow-sm hover:opacity-90 transition-opacity cursor-pointer" />
                    ))}
                  </div>
                </div>
              )}

              {/* Reviews */}
              <div>
                <h3 class="text-lg font-semibold text-slate-900 mb-4">Atsiliepimai</h3>
                <div class="space-y-4">
                  {worker.reviews.map(review => (
                    <div key={review.id} class="bg-slate-50 rounded-lg p-4 border border-slate-100">
                      <div class="flex items-center justify-between mb-2">
                        <span class="font-medium text-slate-900">{review.author}</span>
                        <span class="text-xs text-slate-500">{review.date}</span>
                      </div>
                      <div class="flex items-center mb-2">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} class={`w-3 h-3 ${i < review.rating ? 'text-amber-400 fill-current' : 'text-slate-300'}`} />
                        ))}
                      </div>
                      <p class="text-sm text-slate-600 italic">"{review.text}"</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Booking Widget */}
            <div class="lg:col-span-1">
              <div class="bg-slate-50 border border-slate-200 rounded-xl shadow-sm p-5 sticky top-0">
                <h3 class="text-lg font-semibold text-slate-900 mb-4">Užimtumas ir kontaktai</h3>
                
                <div class="space-y-5">
                  {/* Calendar Picker (Read Only) */}
                  <div class="animate-in fade-in duration-300">
                    <p class="text-sm text-slate-600 mb-2">Meistro užimtumo kalendorius:</p>
                    <SchedulePicker 
                      busyDates={worker.busyDates} 
                      readOnly={true}
                    />
                  </div>

                  {showContactInfo ? (
                    <div class="animate-in fade-in slide-in-from-top-2">
                      <div class="bg-brand-50 border border-brand-100 rounded-lg p-4 mb-4">
                        <h4 class="text-sm font-semibold text-brand-900 mb-3">Kontaktinė informacija</h4>
                        <div class="space-y-3">
                          <div class="flex items-center text-sm text-slate-700">
                            <Phone class="w-4 h-4 mr-3 text-brand-600" />
                            <a href={`tel:${worker.phone}`} class="hover:underline font-medium">{worker.phone}</a>
                          </div>
                          <div class="flex items-center text-sm text-slate-700">
                            <Mail class="w-4 h-4 mr-3 text-brand-600" />
                            <a href={`mailto:${worker.email}`} class="hover:underline font-medium">{worker.email}</a>
                          </div>
                        </div>
                      </div>
                      <button 
                        onClick={handleMessageClick}
                        class="w-full flex items-center justify-center gap-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium py-2.5 px-4 rounded-lg transition-colors shadow-sm"
                      >
                        <MessageSquare class="w-4 h-4" />
                        Rašyti žinutę platformoje
                      </button>
                    </div>
                  ) : (
                    <button 
                      onClick={handleContactClick}
                      class="w-full flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-medium py-3 px-4 rounded-lg transition-colors shadow-sm"
                    >
                      <Phone class="w-4 h-4" />
                      Susisiekti su meistru
                    </button>
                  )}
                  
                  {!isAuthenticated && !showContactInfo && (
                    <p class="text-xs text-center text-slate-500">
                      Norėdami matyti kontaktus, turite prisijungti.
                    </p>
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};
