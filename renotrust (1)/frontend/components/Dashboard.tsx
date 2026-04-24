import React, { useState } from 'react';
import { Calendar, Clock, CheckCircle2, ArrowRight, MessageSquare, Star, Check, User } from 'lucide-react';
import { BookedJob } from '../types';

interface DashboardProps {
  jobs: BookedJob[];
  userRole: 'klientas' | 'meistras';
  onBrowseMore: () => void;
  onMessagePartner: (partnerId: string) => void;
  onCompleteJob: (jobId: string) => void;
  onAddReview: (workerId: string, rating: number, text: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ jobs, userRole, onBrowseMore, onMessagePartner, onCompleteJob, onAddReview }) => {
  const [reviewingJobId, setReviewingJobId] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');

  const isWorker = userRole === 'meistras';

  const handleReviewSubmit = (workerId: string) => {
    if (reviewText.trim()) {
      onAddReview(workerId, rating, reviewText);
      setReviewingJobId(null);
      setRating(5);
      setReviewText('');
    }
  };

  return (
    <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-2xl font-bold text-slate-900">
            {isWorker ? 'Mano darbai' : 'Mano buto projektas'}
          </h1>
          <p class="text-slate-500 mt-1">
            {isWorker ? 'Valdykite savo užsakymus ir klientus.' : 'Valdykite suplanuotus meistrus ir tvarkaraštį.'}
          </p>
        </div>
        {!isWorker && (
          <button 
            onClick={onBrowseMore}
            class="flex items-center gap-2 text-sm font-medium text-brand-600 hover:text-brand-700 bg-brand-50 hover:bg-brand-100 px-4 py-2 rounded-lg transition-colors"
          >
            Rasti daugiau meistrų <ArrowRight class="w-4 h-4" />
          </button>
        )}
      </div>

      {jobs.length === 0 ? (
        <div class="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <Calendar class="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 class="text-lg font-medium text-slate-900">Dar nėra suplanuotų darbų</h3>
          <p class="text-slate-500 mt-2 mb-6">
            {isWorker ? 'Kai klientai užsakys jūsų paslaugas, jos atsiras čia.' : 'Pradėkite ieškoti patikimų meistrų savo naujam butui.'}
          </p>
          {!isWorker && (
            <button 
              onClick={onBrowseMore}
              class="bg-brand-600 hover:bg-brand-700 text-white font-medium py-2 px-6 rounded-lg transition-colors"
            >
              Naršyti meistrus
            </button>
          )}
        </div>
      ) : (
        <div class="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <div class="px-6 py-4 border-b border-slate-200 bg-slate-50">
            <h3 class="font-semibold text-slate-800">Būsimas ir buvęs tvarkaraštis</h3>
          </div>
          <div class="divide-y divide-slate-100">
            {jobs.map((job) => {
              const partnerName = isWorker ? job.clientName : job.workerName;
              const partnerId = isWorker ? job.clientId : job.workerId;

              return (
                <div key={job.id} class="p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-slate-50 transition-colors">
                  <div class="flex items-start gap-4 flex-1">
                    <div class="w-12 h-12 rounded-full bg-brand-100 flex items-center justify-center flex-shrink-0">
                      <span class="text-brand-700 font-bold text-lg">{partnerName.charAt(0).toUpperCase()}</span>
                    </div>
                    <div class="flex-1">
                      <h4 class="text-lg font-semibold text-slate-900">{job.trade}</h4>
                      <p class="text-slate-600 flex items-center gap-1 mt-0.5">
                        <User class="w-4 h-4 text-slate-400" /> 
                        {isWorker ? 'Klientas:' : 'Meistras:'} <span class="font-medium">{partnerName}</span>
                      </p>
                      <div class="flex items-center gap-4 mt-2 text-sm text-slate-500">
                        <span class="flex items-center gap-1">
                          <Calendar class="w-4 h-4" />
                          {new Date(job.startDate).toLocaleDateString()} - {new Date(job.endDate).toLocaleDateString()}
                        </span>
                      </div>

                      {/* Review Form (Only for clients) */}
                      {!isWorker && reviewingJobId === job.id && (
                        <div class="mt-4 bg-white p-4 rounded-lg border border-slate-200 shadow-sm animate-in fade-in">
                          <h5 class="text-sm font-semibold text-slate-800 mb-2">Palikti atsiliepimą apie {job.workerName}</h5>
                          <div class="flex items-center gap-1 mb-3">
                            {[1, 2, 3, 4, 5].map(star => (
                              <button 
                                key={star} 
                                onClick={() => setRating(star)}
                                class="focus:outline-none"
                              >
                                <Star class={`w-6 h-6 ${star <= rating ? 'text-amber-400 fill-current' : 'text-slate-300'}`} />
                              </button>
                            ))}
                          </div>
                          <textarea 
                            value={reviewText}
                            onChange={(e) => setReviewText(e.target.value)}
                            placeholder="Kaip sekėsi darbai?"
                            class="w-full text-sm border border-slate-300 rounded-md p-2 mb-3 focus:ring-brand-500 focus:border-brand-500"
                            rows={3}
                          />
                          <div class="flex gap-2">
                            <button 
                              onClick={() => handleReviewSubmit(job.workerId)}
                              disabled={!reviewText.trim()}
                              class="bg-brand-600 hover:bg-brand-700 disabled:bg-slate-300 text-white text-xs font-medium py-1.5 px-3 rounded transition-colors"
                            >
                              Pateikti atsiliepimą
                            </button>
                            <button 
                              onClick={() => setReviewingJobId(null)}
                              class="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium py-1.5 px-3 rounded transition-colors"
                            >
                              Atšaukti
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div class="flex items-center gap-3 sm:flex-col sm:items-end">
                    <span class={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                      job.status === 'Būsimas' ? 'bg-blue-100 text-blue-800' :
                      job.status === 'Vykdomas' ? 'bg-amber-100 text-amber-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {job.status === 'Būsimas' && <Clock class="w-3 h-3 mr-1" />}
                      {job.status === 'Užbaigtas' && <CheckCircle2 class="w-3 h-3 mr-1" />}
                      {job.status}
                    </span>
                    
                    <div class="flex flex-wrap gap-2 justify-end mt-2">
                      <button 
                        onClick={() => onMessagePartner(partnerId)}
                        class="flex items-center gap-1 text-xs text-brand-600 hover:text-brand-800 font-medium bg-white border border-slate-200 px-2.5 py-1.5 rounded-md shadow-sm hover:bg-slate-50 transition-colors"
                      >
                        <MessageSquare class="w-3.5 h-3.5" /> Žinutė
                      </button>
                      
                      {job.status !== 'Užbaigtas' && (
                        <button 
                          onClick={() => onCompleteJob(job.id)}
                          class="flex items-center gap-1 text-xs text-green-600 hover:text-green-800 font-medium bg-white border border-slate-200 px-2.5 py-1.5 rounded-md shadow-sm hover:bg-slate-50 transition-colors"
                        >
                          <Check class="w-3.5 h-3.5" /> Pažymėti kaip atliktą
                        </button>
                      )}

                      {!isWorker && job.status === 'Užbaigtas' && reviewingJobId !== job.id && (
                        <button 
                          onClick={() => setReviewingJobId(job.id)}
                          class="flex items-center gap-1 text-xs text-amber-600 hover:text-amber-800 font-medium bg-white border border-slate-200 px-2.5 py-1.5 rounded-md shadow-sm hover:bg-slate-50 transition-colors"
                        >
                          <Star class="w-3.5 h-3.5" /> Palikti atsiliepimą
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
