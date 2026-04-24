import React, { useState } from 'react';
import { Shield, Mail, Lock, User as UserIcon, MapPin, Hash, Briefcase, Image as ImageIcon, Calendar, X, UploadCloud, ArrowLeft, Phone } from 'lucide-react';
import { User, Trade, Worker } from '../types';
import { TRADES, CITIES } from '../constants';

interface AuthProps {
  initialRole?: 'klientas' | 'meistras';
  onLogin: (user: User) => void;
  onCancel: () => void;
}

export const Auth: React.FC<AuthProps> = ({ initialRole = 'klientas', onLogin, onCancel }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  // Common fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [city, setCity] = useState('');
  const [zipcode, setZipcode] = useState('');
  const [role, setRole] = useState<'klientas' | 'meistras'>(initialRole);

  // Worker specific fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [trade, setTrade] = useState<Trade>('Patalpų remonto darbai');
  const [description, setDescription] = useState('');
  
  // File upload state
  const [portfolioImages, setPortfolioImages] = useState<string[]>([]);
  
  // Busy dates state
  const [tempDate, setTempDate] = useState('');
  const [busyDatesList, setBusyDatesList] = useState<string[]>([]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      Promise.all(files.map(file => {
        return new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(file);
        });
      })).then(base64Images => {
        setPortfolioImages(prev => [...prev, ...base64Images]);
      });
    }
  };

  const removeImage = (indexToRemove: number) => {
    setPortfolioImages(prev => prev.filter((_, index) => index !== indexToRemove));
  };

  const addBusyDate = () => {
    if (tempDate && !busyDatesList.includes(tempDate)) {
      setBusyDatesList(prev => [...prev, tempDate].sort());
      setTempDate('');
    }
  };

  const removeBusyDate = (dateToRemove: string) => {
    setBusyDatesList(prev => prev.filter(d => d !== dateToRemove));
  };

  const validateForm = (users: any[]) => {
    if (!isLogin) {
      // City validation
      if (!CITIES.includes(city)) {
        setError('Prašome pasirinkti miestą iš pateikto sąrašo (pvz., "Kaunas", o ne "Kauna").');
        return false;
      }

      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        setError('Neteisingas el. pašto formatas.');
        return false;
      }

      // Password validation: min 6 chars, 1 uppercase, 1 number, 1 special char
      const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{6,}$/;
      if (!passwordRegex.test(password)) {
        setError('Slaptažodis turi būti bent 6 simbolių ilgio, turėti bent vieną didžiąją raidę, vieną skaičių ir vieną specialųjį simbolį.');
        return false;
      }

      // Zipcode validation: exactly 5 digits
      const zipRegex = /^\d{5}$/;
      if (!zipRegex.test(zipcode)) {
        setError('Pašto kodas turi susidėti iš lygiai 5 skaitmenų.');
        return false;
      }

      // Username uniqueness
      if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
        setError('Šis vartotojo vardas jau užimtas.');
        return false;
      }

      // Email uniqueness
      if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
        setError('Paskyra su šiuo el. paštu jau egzistuoja.');
        return false;
      }
    }
    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    // Mock database using localStorage
    const usersStr = localStorage.getItem('renotrust_users');
    const users: any[] = usersStr ? JSON.parse(usersStr) : [];

    if (!validateForm(users)) {
      return;
    }

    if (isLogin) {
      const user = users.find(u => u.email === email && u.password === password);
      if (user) {
        const { password: _, ...userWithoutPassword } = user;
        localStorage.setItem('renotrust_current_user', JSON.stringify(userWithoutPassword));
        onLogin(userWithoutPassword as User);
      } else {
        setError('Neteisingas el. paštas arba slaptažodis. Patikrinkite duomenis arba užregistruokite naują paskyrą.');
      }
    } else {
      // Sign Up
      const userId = `user_${Date.now()}`;
      const newUser = {
        id: userId,
        email,
        password, // In a real app, never store plain text passwords
        username,
        city,
        zipcode,
        role
      };
      
      users.push(newUser);
      localStorage.setItem('renotrust_users', JSON.stringify(users));

      // If registering as a worker, create a Worker profile
      if (role === 'meistras') {
        const customWorkersStr = localStorage.getItem('renotrust_custom_workers');
        const customWorkers: Worker[] = customWorkersStr ? JSON.parse(customWorkersStr) : [];
        
        const newWorker: Worker = {
          id: userId, // Link worker profile to user ID
          name: `${firstName} ${lastName}`,
          trade: trade,
          rating: 0,
          reviewCount: 0,
          hourlyRate: 50, // Default rate
          avatarUrl: `https://picsum.photos/seed/${userId}/200/200`,
          description: description,
          experienceYears: 1, // Default
          portfolioImages: portfolioImages,
          reviews: [],
          availability: 'Laisvas dabar',
          busyDates: busyDatesList,
          city: city,
          email: email,
          phone: phone
        };

        customWorkers.push(newWorker);
        localStorage.setItem('renotrust_custom_workers', JSON.stringify(customWorkers));
      }
      
      // Switch to login view and require user to log in manually
      setIsLogin(true);
      setSuccessMessage('Registracija sėkminga! Prašome prisijungti su nauja paskyra.');
      setPassword(''); // Clear password field for security
    }
  };

  const handleSkipLogin = (skipRole: 'klientas' | 'meistras') => {
    const isWorker = skipRole === 'meistras';
    const guestUser: User = {
      // If skipping as worker, use 'w1' to map to the mock worker "Marius Jonaitis" for testing purposes
      id: isWorker ? 'w1' : `guest_${Date.now()}`,
      username: isWorker ? 'Marius Jonaitis' : 'Svečias',
      email: isWorker ? 'marius@renotrust.lt' : 'svecias@renotrust.lt',
      city: 'Vilnius',
      zipcode: '00000',
      role: skipRole
    };
    localStorage.setItem('renotrust_current_user', JSON.stringify(guestUser));
    onLogin(guestUser);
  };

  return (
    <div class="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      <div class="absolute inset-0 opacity-5 bg-[url('https://picsum.photos/seed/bg/1200/800')] bg-cover bg-center mix-blend-overlay pointer-events-none"></div>
      
      <button 
        onClick={onCancel}
        class="absolute top-6 left-6 p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-200 rounded-full transition-colors z-20 flex items-center gap-2"
      >
        <ArrowLeft class="w-6 h-6" />
        <span class="text-sm font-medium hidden sm:block">Grįžti į pagrindinį</span>
      </button>

      <div class="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div class="flex justify-center">
          <Shield class="w-12 h-12 text-brand-600" />
        </div>
        <h2 class="mt-6 text-center text-3xl font-extrabold text-slate-900">
          {isLogin ? 'Prisijungti prie paskyros' : 'Sukurti paskyrą'}
        </h2>
        <p class="mt-2 text-center text-sm text-slate-600">
          {isLogin ? 'Naujokas RenoTrust? ' : 'Jau turite paskyrą? '}
          <button 
            type="button"
            onClick={() => { setIsLogin(!isLogin); setError(''); setSuccessMessage(''); }} 
            class="font-medium text-brand-600 hover:text-brand-500 transition-colors"
          >
            {isLogin ? 'Registruotis' : 'Prisijungti'}
          </button>
        </p>
      </div>

      <div class="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div class="bg-white py-8 px-4 shadow sm:rounded-xl sm:px-10 border border-slate-200">
          <form class="space-y-6" onSubmit={handleSubmit}>
            
            {!isLogin && (
              <div class="space-y-6 animate-in fade-in slide-in-from-top-2 duration-300">
                
                {/* Role Selection */}
                <div class="flex p-1 bg-slate-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setRole('klientas')}
                    class={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${role === 'klientas' ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    Klientas
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('meistras')}
                    class={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${role === 'meistras' ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    Meistras
                  </button>
                </div>

                {/* Common Registration Fields */}
                <div>
                  <label htmlFor="username" class="block text-sm font-medium text-slate-700">Vartotojo vardas</label>
                  <div class="mt-1 relative rounded-md shadow-sm">
                    <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <UserIcon class="h-5 w-5 text-slate-400" />
                    </div>
                    <input
                      id="username"
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      class="focus:ring-brand-500 focus:border-brand-500 block w-full pl-10 sm:text-sm border-slate-300 rounded-md py-2 border"
                      placeholder="jonas123"
                    />
                  </div>
                </div>

                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="city" class="block text-sm font-medium text-slate-700">Miestas</label>
                    <div class="mt-1 relative rounded-md shadow-sm">
                      <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <MapPin class="h-5 w-5 text-slate-400" />
                      </div>
                      <input
                        id="city"
                        type="text"
                        list="cities"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        class="focus:ring-brand-500 focus:border-brand-500 block w-full pl-10 sm:text-sm border-slate-300 rounded-md py-2 border"
                        placeholder="Vilnius"
                      />
                      <datalist id="cities">
                        {CITIES.map(c => <option key={c} value={c} />)}
                      </datalist>
                    </div>
                  </div>
                  <div>
                    <label htmlFor="zipcode" class="block text-sm font-medium text-slate-700">Pašto kodas</label>
                    <div class="mt-1 relative rounded-md shadow-sm">
                      <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Hash class="h-5 w-5 text-slate-400" />
                      </div>
                      <input
                        id="zipcode"
                        type="text"
                        required
                        pattern="\d{5}"
                        title="Pašto kodas turi susidėti iš 5 skaitmenų"
                        value={zipcode}
                        onChange={(e) => setZipcode(e.target.value)}
                        class="focus:ring-brand-500 focus:border-brand-500 block w-full pl-10 sm:text-sm border-slate-300 rounded-md py-2 border"
                        placeholder="01100"
                      />
                    </div>
                  </div>
                </div>

                {/* Worker Specific Fields */}
                {role === 'meistras' && (
                  <div class="space-y-4 pt-4 border-t border-slate-200 animate-in fade-in">
                    <h3 class="text-sm font-semibold text-slate-800">Profesionali informacija</h3>
                    
                    <div class="grid grid-cols-2 gap-4">
                      <div>
                        <label class="block text-xs font-medium text-slate-700">Vardas</label>
                        <input
                          type="text"
                          required
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          class="mt-1 focus:ring-brand-500 focus:border-brand-500 block w-full sm:text-sm border-slate-300 rounded-md py-2 px-3 border"
                          placeholder="Jonas"
                        />
                      </div>
                      <div>
                        <label class="block text-xs font-medium text-slate-700">Pavardė</label>
                        <input
                          type="text"
                          required
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          class="mt-1 focus:ring-brand-500 focus:border-brand-500 block w-full sm:text-sm border-slate-300 rounded-md py-2 px-3 border"
                          placeholder="Jonaitis"
                        />
                      </div>
                    </div>

                    <div>
                      <label class="block text-xs font-medium text-slate-700">Telefono numeris</label>
                      <div class="mt-1 relative rounded-md shadow-sm">
                        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Phone class="h-4 w-4 text-slate-400" />
                        </div>
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          class="focus:ring-brand-500 focus:border-brand-500 block w-full pl-10 sm:text-sm border-slate-300 rounded-md py-2 border"
                          placeholder="+370 600 00000"
                        />
                      </div>
                    </div>

                    <div>
                      <label class="block text-xs font-medium text-slate-700">Sritis / Profesija</label>
                      <div class="mt-1 relative rounded-md shadow-sm">
                        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Briefcase class="h-4 w-4 text-slate-400" />
                        </div>
                        <select
                          value={trade}
                          onChange={(e) => setTrade(e.target.value as Trade)}
                          class="focus:ring-brand-500 focus:border-brand-500 block w-full pl-10 sm:text-sm border-slate-300 rounded-md py-2 border bg-white"
                        >
                          {TRADES.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label class="block text-xs font-medium text-slate-700">Aprašymas</label>
                      <textarea
                        required
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={3}
                        class="mt-1 focus:ring-brand-500 focus:border-brand-500 block w-full sm:text-sm border-slate-300 rounded-md py-2 px-3 border"
                        placeholder="Papasakokite klientams apie savo patirtį ir įgūdžius..."
                      />
                    </div>

                    <div>
                      <label class="block text-xs font-medium text-slate-700 mb-1">Naujausių darbų nuotraukos</label>
                      <div class="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-slate-300 border-dashed rounded-md hover:bg-slate-50 transition-colors relative">
                        <div class="space-y-1 text-center">
                          <UploadCloud class="mx-auto h-12 w-12 text-slate-400" />
                          <div class="flex text-sm text-slate-600 justify-center">
                            <label htmlFor="file-upload" class="relative cursor-pointer bg-white rounded-md font-medium text-brand-600 hover:text-brand-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-brand-500">
                              <span>Įkelti failus</span>
                              <input id="file-upload" name="file-upload" type="file" class="sr-only" multiple accept="image/*" onChange={handleFileChange} />
                            </label>
                            <p class="pl-1">arba nutempkite čia</p>
                          </div>
                          <p class="text-xs text-slate-500">PNG, JPG, GIF iki 10MB</p>
                        </div>
                      </div>
                      
                      {/* Image Previews */}
                      {portfolioImages.length > 0 && (
                        <div class="mt-3 grid grid-cols-3 gap-2">
                          {portfolioImages.map((img, idx) => (
                            <div key={idx} class="relative group">
                              <img src={img} alt={`Preview ${idx}`} class="h-20 w-full object-cover rounded-md border border-slate-200" />
                              <button 
                                type="button"
                                onClick={() => removeImage(idx)}
                                class="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <X class="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <label class="block text-xs font-medium text-slate-700">Užimtos datos</label>
                      <div class="mt-1 flex gap-2">
                        <div class="relative flex-1 rounded-md shadow-sm">
                          <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Calendar class="h-4 w-4 text-slate-400" />
                          </div>
                          <input
                            type="date"
                            value={tempDate}
                            onChange={(e) => setTempDate(e.target.value)}
                            class="focus:ring-brand-500 focus:border-brand-500 block w-full pl-10 sm:text-sm border-slate-300 rounded-md py-2 border"
                          />
                        </div>
                        <button 
                          type="button"
                          onClick={addBusyDate}
                          disabled={!tempDate}
                          class="bg-slate-200 hover:bg-slate-300 text-slate-800 px-3 py-2 rounded-md text-sm font-medium transition-colors disabled:opacity-50"
                        >
                          Pridėti
                        </button>
                      </div>
                      
                      {/* Selected Dates Tags */}
                      {busyDatesList.length > 0 && (
                        <div class="mt-3 flex flex-wrap gap-2">
                          {busyDatesList.map(date => (
                            <span key={date} class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                              {date}
                              <button 
                                type="button" 
                                onClick={() => removeBusyDate(date)}
                                class="ml-1.5 inline-flex items-center justify-center w-4 h-4 rounded-full text-red-400 hover:bg-red-200 hover:text-red-500 focus:outline-none"
                              >
                                <X class="w-3 h-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div>
              <label htmlFor="email" class="block text-sm font-medium text-slate-700">El. pašto adresas</label>
              <div class="mt-1 relative rounded-md shadow-sm">
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail class="h-5 w-5 text-slate-400" />
                </div>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  class="focus:ring-brand-500 focus:border-brand-500 block w-full pl-10 sm:text-sm border-slate-300 rounded-md py-2 border"
                  placeholder="jusu@pastas.lt"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" class="block text-sm font-medium text-slate-700">Slaptažodis</label>
              <div class="mt-1 relative rounded-md shadow-sm">
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock class="h-5 w-5 text-slate-400" />
                </div>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  class="focus:ring-brand-500 focus:border-brand-500 block w-full pl-10 sm:text-sm border-slate-300 rounded-md py-2 border"
                  placeholder="••••••••"
                />
              </div>
              {!isLogin && (
                <p class="mt-1 text-[10px] text-slate-500">
                  Min. 6 simboliai, 1 didžioji raidė, 1 skaičius, 1 specialus simbolis.
                </p>
              )}
            </div>

            {error && (
              <div class="text-red-700 text-sm bg-red-50 p-3 rounded-md border border-red-200">
                {error}
              </div>
            )}

            {successMessage && (
              <div class="text-green-700 text-sm bg-green-50 p-3 rounded-md border border-green-200">
                {successMessage}
              </div>
            )}

            <div class="space-y-3">
              <button
                type="submit"
                class="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 transition-colors"
              >
                {isLogin ? 'Prisijungti' : 'Sukurti paskyrą'}
              </button>
              
              <div class="relative">
                <div class="absolute inset-0 flex items-center">
                  <div class="w-full border-t border-slate-300"></div>
                </div>
                <div class="relative flex justify-center text-sm">
                  <span class="px-2 bg-white text-slate-500">arba</span>
                </div>
              </div>

              <div class="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleSkipLogin('klientas')}
                  class="w-full flex justify-center py-2 px-4 border border-slate-300 rounded-md shadow-sm text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 transition-colors"
                >
                  Svečias (Klientas)
                </button>
                <button
                  type="button"
                  onClick={() => handleSkipLogin('meistras')}
                  class="w-full flex justify-center py-2 px-4 border border-slate-300 rounded-md shadow-sm text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 transition-colors"
                >
                  Svečias (Meistras)
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
