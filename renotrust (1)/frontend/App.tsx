import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, Home, LayoutDashboard, Shield, Filter, MessageSquare, 
  Zap, Wrench, Paintbrush, Hammer, HardHat, ArrowLeft,
  LogOut, MapPin, User as UserIcon, Wind, Plug, MessageCircle, Sparkles, TreePine, Sofa, ShieldAlert, Calendar, Settings
} from 'lucide-react';
import { Worker, Trade, BookedJob, Message, User, Review } from './types';
import { MOCK_WORKERS, MOCK_BOOKED_JOBS, TRADES, MOCK_MESSAGES, CITIES } from './constants';
import { WorkerCard } from './components/WorkerCard';
import { WorkerModal } from './components/WorkerModal';
import { Dashboard } from './components/Dashboard';
import { MessagesView } from './components/MessagesView';
import { Auth } from './components/Auth';
import { WorkerSchedule } from './components/WorkerSchedule';
import { ProfileView } from './components/ProfileView';

type ViewState = 'search' | 'dashboard' | 'messages' | 'schedule' | 'profile';

const TRADE_CATEGORIES = [
  { name: 'Patalpų remonto darbai' as Trade, icon: Hammer, description: 'Smulkus ir stambus patalpų remontas' },
  { name: 'Statybos darbai' as Trade, icon: HardHat, description: 'Mūrijimas, betonavimas, stogų dengimas' },
  { name: 'Santechnikos darbai' as Trade, icon: Wrench, description: 'Vamzdžiai, nuotėkiai, montavimas' },
  { name: 'Elektros darbai' as Trade, icon: Zap, description: 'Laidai, skydeliai, išmanieji namai' },
  { name: 'Šildymo, vėdinimo ir oro kondicionavimo darbai' as Trade, icon: Wind, description: 'Šildymo sistemos, kondicionieriai' },
  { name: 'Vidaus apdailos darbai' as Trade, icon: Paintbrush, description: 'Dažymas, grindų klojimas, gipso kartonas' },
  { name: 'Buitinės technikos pajungimas' as Trade, icon: Plug, description: 'Skalbimo mašinų, orkaičių pajungimas' },
  { name: 'Konsultacijos' as Trade, icon: MessageCircle, description: 'Sąmatų sudarymas, techninės konsultacijos' },
  { name: 'Valymo paslaugos' as Trade, icon: Sparkles, description: 'Poremontinis valymas, langų valymas' },
  { name: 'Aplinkos tvarkymas ir priežiūra' as Trade, icon: TreePine, description: 'Apželdinimas, trinkelių klojimas' },
  { name: 'Baldų surinkimas' as Trade, icon: Sofa, description: 'Virtuvės, svetainės baldų surinkimas' },
  { name: 'Apsaugos darbai' as Trade, icon: ShieldAlert, description: 'Signalizacijos, kamerų montavimas' },
];

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [authMode, setAuthMode] = useState<'klientas' | 'meistras' | null>(null);

  const [currentView, setCurrentView] = useState<ViewState>('search');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTrade, setSelectedTrade] = useState<Trade | 'All'>('All');
  const [selectedCity, setSelectedCity] = useState<string>('Visi miestai');
  const [selectedWorker, setSelectedWorker] = useState<Worker | null>(null);
  const [bookedJobs, setBookedJobs] = useState<BookedJob[]>(MOCK_BOOKED_JOBS);
  
  // Workers state (combines mock data with custom registered workers)
  const [workers, setWorkers] = useState<Worker[]>([]);

  // Messaging state
  const [messages, setMessages] = useState<Message[]>(MOCK_MESSAGES);
  const [activeChatWorkerId, setActiveChatWorkerId] = useState<string | null>(null);

  // Initialize session and workers
  useEffect(() => {
    const storedUser = localStorage.getItem('renotrust_current_user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setCurrentUser(parsedUser);
        // Set default view based on role
        setCurrentView(parsedUser.role === 'meistras' ? 'dashboard' : 'search');
      } catch (e) {
        console.error("Failed to parse user session");
      }
    }
    
    const customWorkersStr = localStorage.getItem('renotrust_custom_workers');
    const customWorkers = customWorkersStr ? JSON.parse(customWorkersStr) : [];
    setWorkers([...MOCK_WORKERS, ...customWorkers]);
    
    setIsAuthLoading(false);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('renotrust_current_user');
    setCurrentUser(null);
    setCurrentView('search');
  };

  const isWorker = currentUser?.role === 'meistras';

  const filteredWorkers = useMemo(() => {
    return workers.filter(worker => {
      const matchesSearch = worker.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            worker.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesTrade = selectedTrade === 'All' || worker.trade === selectedTrade;
      const matchesCity = selectedCity === 'Visi miestai' || worker.city === selectedCity;

      return matchesSearch && matchesTrade && matchesCity;
    });
  }, [workers, searchQuery, selectedTrade, selectedCity]);

  // Filter jobs for the current user
  const userJobs = useMemo(() => {
    if (!currentUser) return [];
    return bookedJobs.filter(job => 
      isWorker ? job.workerId === currentUser.id : job.clientId === currentUser.id
    );
  }, [bookedJobs, currentUser, isWorker]);

  const handleAuthRequired = () => {
    setSelectedWorker(null);
    setAuthMode('klientas');
  };

  const handleCompleteJob = (jobId: string) => {
    setBookedJobs(prev => prev.map(job => 
      job.id === jobId ? { ...job, status: 'Užbaigtas' } : job
    ));
  };

  const handleAddReview = (workerId: string, rating: number, text: string) => {
    const newReview: Review = {
      id: `rev_${Date.now()}`,
      author: currentUser?.username || 'Anonimas',
      rating,
      date: new Date().toISOString().split('T')[0],
      text
    };

    setWorkers(prevWorkers => {
      const updatedWorkers = prevWorkers.map(w => {
        if (w.id === workerId) {
          const updatedReviews = [newReview, ...w.reviews];
          const newRating = updatedReviews.reduce((acc, r) => acc + r.rating, 0) / updatedReviews.length;
          return { 
            ...w, 
            reviews: updatedReviews, 
            rating: newRating, 
            reviewCount: updatedReviews.length 
          };
        }
        return w;
      });

      // Update localStorage for custom workers
      const customWorkersStr = localStorage.getItem('renotrust_custom_workers');
      if (customWorkersStr) {
        let customWorkers: Worker[] = JSON.parse(customWorkersStr);
        customWorkers = customWorkers.map(cw => {
          const updated = updatedWorkers.find(uw => uw.id === cw.id);
          return updated ? updated : cw;
        });
        localStorage.setItem('renotrust_custom_workers', JSON.stringify(customWorkers));
      }

      return updatedWorkers;
    });
  };

  const handleStartMessage = (partnerId: string) => {
    setActiveChatWorkerId(partnerId);
    setCurrentView('messages');
  };

  const handleSendMessage = (chatPartnerId: string, text: string) => {
    if (!currentUser) return;

    const workerId = isWorker ? currentUser.id : chatPartnerId;
    const clientId = isWorker ? chatPartnerId : currentUser.id;
    
    const workerName = isWorker ? currentUser.username : (workers.find(w => w.id === workerId)?.name || 'Meistras');
    const clientName = isWorker ? (messages.find(m => m.clientId === clientId)?.clientName || 'Klientas') : currentUser.username;

    const newMessage: Message = {
      id: `msg_${Date.now()}`,
      workerId,
      workerName,
      clientId,
      clientName,
      senderId: currentUser.id,
      text,
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const handleUpdateBusyDates = (newDates: string[]) => {
    if (!currentUser || !isWorker) return;

    setWorkers(prevWorkers => {
      const updatedWorkers = prevWorkers.map(w => {
        if (w.id === currentUser.id) {
          return { ...w, busyDates: newDates };
        }
        return w;
      });

      // Update localStorage for custom workers
      const customWorkersStr = localStorage.getItem('renotrust_custom_workers');
      if (customWorkersStr) {
        let customWorkers: Worker[] = JSON.parse(customWorkersStr);
        customWorkers = customWorkers.map(cw => {
          if (cw.id === currentUser.id) {
            return { ...cw, busyDates: newDates };
          }
          return cw;
        });
        localStorage.setItem('renotrust_custom_workers', JSON.stringify(customWorkers));
      }

      return updatedWorkers;
    });
  };

  const handleUpdateProfile = (updatedUser: User, updatedWorker?: Worker) => {
    // Update current user
    setCurrentUser(updatedUser);
    localStorage.setItem('renotrust_current_user', JSON.stringify(updatedUser));

    // Update users list
    const usersStr = localStorage.getItem('renotrust_users');
    if (usersStr) {
      let users: User[] = JSON.parse(usersStr);
      users = users.map(u => u.id === updatedUser.id ? { ...u, ...updatedUser } : u);
      localStorage.setItem('renotrust_users', JSON.stringify(users));
    }

    // Update worker if applicable
    if (updatedWorker) {
      setWorkers(prev => prev.map(w => w.id === updatedWorker.id ? updatedWorker : w));
      const customWorkersStr = localStorage.getItem('renotrust_custom_workers');
      if (customWorkersStr) {
        let customWorkers: Worker[] = JSON.parse(customWorkersStr);
        // If worker exists, update it, otherwise add it (edge case)
        const exists = customWorkers.some(cw => cw.id === updatedWorker.id);
        if (exists) {
          customWorkers = customWorkers.map(cw => cw.id === updatedWorker.id ? updatedWorker : cw);
        } else {
          customWorkers.push(updatedWorker);
        }
        localStorage.setItem('renotrust_custom_workers', JSON.stringify(customWorkers));
      }
    }

    setCurrentView(updatedUser.role === 'meistras' ? 'dashboard' : 'search');
  };

  if (isAuthLoading) {
    return <div class="min-h-screen flex items-center justify-center bg-slate-50">Kraunama...</div>;
  }

  if (authMode) {
    return (
      <Auth 
        initialRole={authMode} 
        onLogin={(user) => {
          setCurrentUser(user);
          setAuthMode(null);
          setCurrentView(user.role === 'meistras' ? 'dashboard' : 'search');
        }} 
        onCancel={() => setAuthMode(null)}
      />
    );
  }

  // Calculate unread messages (mock logic: just count total messages for badge)
  const userMessages = currentUser ? messages.filter(m => isWorker ? m.workerId === currentUser.id : m.clientId === currentUser.id) : [];
  const messageCount = Array.from(new Set(userMessages.map(m => isWorker ? m.clientId : m.workerId))).length;

  // Determine if we should show the categories grid or the list of workers
  const showCategories = searchQuery === '' && selectedTrade === 'All';

  const currentWorkerProfile = isWorker ? workers.find(w => w.id === currentUser.id) : null;

  return (
    <div class="min-h-screen flex flex-col bg-slate-50">
      {/* Navigation */}
      <nav class="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex justify-between h-16">
            <div class="flex items-center cursor-pointer" onClick={() => { 
              if (!isWorker) {
                setCurrentView('search'); setSelectedTrade('All'); setSearchQuery(''); setSelectedCity('Visi miestai'); 
              } else {
                setCurrentView('dashboard');
              }
            }}>
              <Shield class="w-8 h-8 text-brand-600" />
              <span class="ml-2 text-xl font-bold text-slate-900 tracking-tight hidden md:block">RenoTrust</span>
            </div>
            
            <div class="flex items-center space-x-1 sm:space-x-2 overflow-x-auto no-scrollbar flex-1 justify-center md:justify-start md:ml-8">
              {!currentUser ? (
                <div class="flex items-center gap-2 ml-auto">
                  <button 
                    onClick={() => setAuthMode('meistras')}
                    class="text-sm font-medium text-slate-600 hover:text-slate-900 px-3 py-2 transition-colors"
                  >
                    Prisijungti kaip meistras
                  </button>
                  <button 
                    onClick={() => setAuthMode('klientas')}
                    class="text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 px-4 py-2 rounded-md transition-colors shadow-sm"
                  >
                    Prisijungti kaip klientas
                  </button>
                </div>
              ) : (
                <>
                  {!isWorker && (
                    <button 
                      onClick={() => { setCurrentView('search'); setSelectedTrade('All'); setSearchQuery(''); }}
                      class={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${currentView === 'search' ? 'text-brand-600 bg-brand-50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'}`}
                    >
                      <Home class="w-4 h-4 sm:mr-2" /> <span class="hidden sm:inline">Rasti meistrus</span>
                    </button>
                  )}
                  <button 
                    onClick={() => setCurrentView('dashboard')}
                    class={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${currentView === 'dashboard' ? 'text-brand-600 bg-brand-50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'}`}
                  >
                    <LayoutDashboard class="w-4 h-4 sm:mr-2" /> <span class="hidden sm:inline">{isWorker ? 'Mano darbai' : 'Mano projektas'}</span>
                    {userJobs.length > 0 && (
                      <span class="ml-1.5 bg-brand-100 text-brand-700 py-0.5 px-2 rounded-full text-xs">
                        {userJobs.length}
                      </span>
                    )}
                  </button>
                  {isWorker && (
                    <button 
                      onClick={() => setCurrentView('schedule')}
                      class={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${currentView === 'schedule' ? 'text-brand-600 bg-brand-50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'}`}
                    >
                      <Calendar class="w-4 h-4 sm:mr-2" /> <span class="hidden sm:inline">Mano tvarkaraštis</span>
                    </button>
                  )}
                  <button 
                    onClick={() => setCurrentView('messages')}
                    class={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${currentView === 'messages' ? 'text-brand-600 bg-brand-50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'}`}
                  >
                    <MessageSquare class="w-4 h-4 sm:mr-2" /> <span class="hidden sm:inline">Žinutės</span>
                    {messageCount > 0 && (
                      <span class="ml-1.5 bg-red-100 text-red-600 py-0.5 px-2 rounded-full text-xs">
                        {messageCount}
                      </span>
                    )}
                  </button>
                </>
              )}
            </div>

            {/* User Profile & Sign Out */}
            {currentUser && (
              <div class="flex items-center gap-2 pl-4 border-l border-slate-200 ml-2">
                <div class="hidden lg:block text-sm text-slate-700 text-right mr-2">
                  <div class="font-semibold leading-tight">{currentUser.username}</div>
                  <div class="text-xs text-slate-500 leading-tight capitalize">{currentUser.role} • {currentUser.city}</div>
                </div>
                
                <button 
                  onClick={() => setCurrentView('profile')}
                  class={`flex items-center justify-center w-9 h-9 rounded-full font-bold border transition-colors ${currentView === 'profile' ? 'bg-brand-600 text-white border-brand-700' : 'bg-brand-100 text-brand-700 border-brand-200 hover:bg-brand-200'}`}
                  title="Profilio nustatymai"
                >
                  {currentUser.username.charAt(0).toUpperCase()}
                </button>

                <button 
                  onClick={() => setCurrentView('profile')}
                  class={`hidden sm:flex items-center gap-1.5 px-2 py-1.5 rounded-md transition-colors ${currentView === 'profile' ? 'text-brand-700 bg-brand-50' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'}`}
                  title="Profilis"
                >
                  <Settings class="w-4 h-4" />
                </button>

                <button 
                  onClick={handleLogout} 
                  class="flex items-center gap-1.5 px-2 py-1.5 text-red-600 hover:bg-red-50 rounded-md transition-colors ml-1"
                  title="Atsijungti"
                >
                  <LogOut class="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main class="flex-grow">
        {currentView === 'search' && !isWorker && (
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            
            {/* Hero / Search Section */}
            <div class="bg-brand-900 rounded-2xl p-8 sm:p-12 mb-8 text-center relative overflow-hidden">
              <div class="absolute inset-0 opacity-10 bg-[url('https://picsum.photos/seed/bg/1200/400')] bg-cover bg-center mix-blend-overlay"></div>
              <div class="relative z-10">
                <h1 class="text-3xl sm:text-4xl font-bold text-white mb-4">
                  Kurkite savo svajonių namus su patikimais profesionalais
                </h1>
                <p class="text-brand-100 text-lg max-w-2xl mx-auto mb-8">
                  Raskite patikrintus elektrikus, santechnikus ir statybininkus savo naujam butui. Skaitykite atsiliepimus ir drąsiai planuokite darbus.
                </p>
                
                <div class="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-2 flex flex-col sm:flex-row gap-2">
                  <div class="flex-1 relative">
                    <Search class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                    <input 
                      type="text" 
                      placeholder="Ieškoti pagal vardą ar raktažodį..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      class="w-full pl-10 pr-4 py-3 rounded-md border-none focus:ring-2 focus:ring-brand-500 outline-none text-slate-900"
                    />
                  </div>
                  <div class="w-full sm:w-48 border-t sm:border-t-0 sm:border-l border-slate-200">
                    <select 
                      value={selectedCity}
                      onChange={(e) => setSelectedCity(e.target.value)}
                      class="w-full px-4 py-3 bg-transparent border-none focus:ring-0 outline-none text-slate-700 cursor-pointer"
                    >
                      <option value="Visi miestai">Visi miestai</option>
                      {CITIES.map(city => (
                        <option key={city} value={city}>{city}</option>
                      ))}
                    </select>
                  </div>
                  <div class="w-full sm:w-48 border-t sm:border-t-0 sm:border-l border-slate-200">
                    <select 
                      value={selectedTrade}
                      onChange={(e) => setSelectedTrade(e.target.value as Trade | 'All')}
                      class="w-full px-4 py-3 bg-transparent border-none focus:ring-0 outline-none text-slate-700 cursor-pointer"
                    >
                      <option value="All">Visos sritys</option>
                      {TRADES.map(trade => (
                        <option key={trade} value={trade}>{trade}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {showCategories ? (
              /* Categories Grid View */
              <div class="animate-in fade-in duration-300">
                <div class="flex items-center justify-between mb-6">
                  <h2 class="text-2xl font-bold text-slate-900">Su kuo jums reikia pagalbos?</h2>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {TRADE_CATEGORIES.map((category) => {
                    const Icon = category.icon;
                    // Count workers in this category, respecting the City filter
                    const workerCount = workers.filter(w => {
                      const isTrade = w.trade === category.name;
                      const isCity = selectedCity === 'Visi miestai' || w.city === selectedCity;
                      return isTrade && isCity;
                    }).length;
                    
                    return (
                      <div 
                        key={category.name}
                        onClick={() => setSelectedTrade(category.name)}
                        class="bg-white p-6 rounded-2xl border border-slate-200 hover:border-brand-500 hover:shadow-md transition-all cursor-pointer flex flex-col items-center text-center group"
                      >
                        <div class="w-16 h-16 bg-brand-50 text-brand-600 rounded-full flex items-center justify-center mb-4 group-hover:bg-brand-600 group-hover:text-white transition-colors">
                          <Icon class="w-8 h-8" />
                        </div>
                        <h3 class="text-lg font-semibold text-slate-900 mb-2">{category.name}</h3>
                        <p class="text-sm text-slate-500 mb-4">{category.description}</p>
                        <span class={`mt-auto text-xs font-medium px-3 py-1 rounded-full ${workerCount > 0 ? 'text-brand-700 bg-brand-50' : 'text-slate-500 bg-slate-100'}`}>
                          {workerCount} {workerCount === 1 ? 'Meistras' : 'Meistrai'} laisvi
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* Workers List View */
              <div class="animate-in fade-in duration-300">
                {/* Back button if a specific trade is selected without search */}
                {selectedTrade !== 'All' && searchQuery === '' && (
                  <button 
                    onClick={() => setSelectedTrade('All')}
                    class="flex items-center text-sm font-medium text-slate-500 hover:text-brand-600 mb-6 transition-colors"
                  >
                    <ArrowLeft class="w-4 h-4 mr-1" /> Atgal į visas kategorijas
                  </button>
                )}

                {/* Filters & Results Header */}
                <div class="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                  <h2 class="text-xl font-semibold text-slate-800">
                    {selectedTrade !== 'All' ? `${selectedTrade}` : 'Meistrai'} 
                    <span class="text-slate-500 text-base font-normal ml-2">({filteredWorkers.length} rasta)</span>
                  </h2>
                </div>

                {/* Results Grid */}
                {filteredWorkers.length > 0 ? (
                  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredWorkers.map(worker => (
                      <WorkerCard 
                        key={worker.id} 
                        worker={worker} 
                        onClick={setSelectedWorker} 
                      />
                    ))}
                  </div>
                ) : (
                  <div class="text-center py-12 bg-white rounded-xl border border-slate-200">
                    <Filter class="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <h3 class="text-lg font-medium text-slate-900">Meistrų nerasta</h3>
                    <p class="text-slate-500">
                      {selectedCity !== 'Visi miestai' 
                        ? `Neradome jokių atitinkančių meistrų mieste ${selectedCity}. Pabandykite pakeisti miestą arba filtrus.` 
                        : 'Pabandykite pakeisti paiešką arba filtrus.'}
                    </p>
                    <button 
                      onClick={() => { setSearchQuery(''); setSelectedTrade('All'); setSelectedCity('Visi miestai'); }}
                      class="mt-4 text-brand-600 hover:text-brand-700 font-medium"
                    >
                      Išvalyti visus filtrus
                    </button>
                  </div>
                )}
              </div>
            )}

          </div>
        )}

        {currentView === 'dashboard' && currentUser && (
          <Dashboard 
            jobs={userJobs} 
            userRole={currentUser.role}
            onBrowseMore={() => { setCurrentView('search'); setSelectedTrade('All'); setSearchQuery(''); }} 
            onMessagePartner={handleStartMessage}
            onCompleteJob={handleCompleteJob}
            onAddReview={handleAddReview}
          />
        )}

        {currentView === 'schedule' && isWorker && currentWorkerProfile && (
          <WorkerSchedule 
            busyDates={currentWorkerProfile.busyDates}
            onUpdateDates={handleUpdateBusyDates}
          />
        )}

        {currentView === 'messages' && currentUser && (
          <MessagesView 
            currentUser={currentUser}
            workers={workers}
            messages={messages}
            activeChatId={activeChatWorkerId}
            onSendMessage={handleSendMessage}
            onSelectChat={setActiveChatWorkerId}
            onBack={() => setCurrentView('dashboard')}
          />
        )}

        {currentView === 'profile' && currentUser && (
          <ProfileView 
            currentUser={currentUser}
            workerProfile={currentWorkerProfile}
            onSave={handleUpdateProfile}
            onCancel={() => setCurrentView(isWorker ? 'dashboard' : 'search')}
          />
        )}
      </main>

      {/* Modals */}
      {selectedWorker && !isWorker && (
        <WorkerModal 
          worker={selectedWorker} 
          isAuthenticated={!!currentUser}
          onAuthRequired={handleAuthRequired}
          onClose={() => setSelectedWorker(null)} 
          onBook={(worker, start, end) => {}} // No longer used for booking
          onMessage={handleStartMessage}
        />
      )}
    </div>
  );
}
