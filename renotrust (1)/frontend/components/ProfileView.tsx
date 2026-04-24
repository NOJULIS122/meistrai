import React, { useState } from 'react';
import { User, Worker, Trade } from '../types';
import { CITIES, TRADES } from '../constants';
import { Save, X, UploadCloud, User as UserIcon, MapPin, Hash, Briefcase, Image as ImageIcon, DollarSign, Phone } from 'lucide-react';

interface ProfileViewProps {
  currentUser: User;
  workerProfile?: Worker | null;
  onSave: (updatedUser: User, updatedWorker?: Worker) => void;
  onCancel: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ currentUser, workerProfile, onSave, onCancel }) => {
  // User state
  const [username, setUsername] = useState(currentUser.username);
  const [city, setCity] = useState(currentUser.city);
  const [zipcode, setZipcode] = useState(currentUser.zipcode);
  
  // Worker state
  const [name, setName] = useState(workerProfile?.name || '');
  const [phone, setPhone] = useState(workerProfile?.phone || '');
  const [trade, setTrade] = useState<Trade>(workerProfile?.trade || 'Patalpų remonto darbai');
  const [hourlyRate, setHourlyRate] = useState(workerProfile?.hourlyRate?.toString() || '50');
  const [description, setDescription] = useState(workerProfile?.description || '');
  const [portfolioImages, setPortfolioImages] = useState<string[]>(workerProfile?.portfolioImages || []);

  const [error, setError] = useState('');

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!CITIES.includes(city)) {
      setError('Prašome pasirinkti miestą iš pateikto sąrašo.');
      return;
    }

    const zipRegex = /^\d{5}$/;
    if (!zipRegex.test(zipcode)) {
      setError('Pašto kodas turi susidėti iš lygiai 5 skaitmenų.');
      return;
    }

    const updatedUser: User = {
      ...currentUser,
      username,
      city,
      zipcode
    };

    let updatedWorker: Worker | undefined;

    if (currentUser.role === 'meistras' && workerProfile) {
      const parsedRate = parseFloat(hourlyRate);
      if (isNaN(parsedRate) || parsedRate <= 0) {
        setError('Įveskite teisingą valandinį įkainį.');
        return;
      }

      updatedWorker = {
        ...workerProfile,
        name,
        phone,
        trade,
        hourlyRate: parsedRate,
        description,
        portfolioImages,
        city // Sync city with user profile
      };
    }

    onSave(updatedUser, updatedWorker);
  };

  return (
    <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="mb-8 flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-slate-900">Profilio nustatymai</h1>
          <p class="text-slate-500 mt-1">Atnaujinkite savo asmeninę ir profesinę informaciją.</p>
        </div>
        <button 
          onClick={onCancel}
          class="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
        >
          <X class="w-6 h-6" />
        </button>
      </div>

      <form onSubmit={handleSubmit} class="space-y-8">
        {/* Basic Info Section */}
        <div class="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div class="px-6 py-4 border-b border-slate-200 bg-slate-50">
            <h3 class="font-semibold text-slate-800">Pagrindinė informacija</h3>
          </div>
          <div class="p-6 space-y-6">
            <div>
              <label class="block text-sm font-medium text-slate-700">Vartotojo vardas</label>
              <div class="mt-1 relative rounded-md shadow-sm">
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <UserIcon class="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  class="focus:ring-brand-500 focus:border-brand-500 block w-full pl-10 sm:text-sm border-slate-300 rounded-md py-2 border"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label class="block text-sm font-medium text-slate-700">Miestas</label>
                <div class="mt-1 relative rounded-md shadow-sm">
                  <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <MapPin class="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    list="profile-cities"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    class="focus:ring-brand-500 focus:border-brand-500 block w-full pl-10 sm:text-sm border-slate-300 rounded-md py-2 border"
                  />
                  <datalist id="profile-cities">
                    {CITIES.map(c => <option key={c} value={c} />)}
                  </datalist>
                </div>
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-700">Pašto kodas</label>
                <div class="mt-1 relative rounded-md shadow-sm">
                  <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Hash class="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    required
                    pattern="\d{5}"
                    value={zipcode}
                    onChange={(e) => setZipcode(e.target.value)}
                    class="focus:ring-brand-500 focus:border-brand-500 block w-full pl-10 sm:text-sm border-slate-300 rounded-md py-2 border"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Worker Info Section */}
        {currentUser.role === 'meistras' && (
          <div class="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div class="px-6 py-4 border-b border-slate-200 bg-slate-50">
              <h3 class="font-semibold text-slate-800">Profesionali informacija</h3>
            </div>
            <div class="p-6 space-y-6">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label class="block text-sm font-medium text-slate-700">Vardas ir Pavardė</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    class="mt-1 focus:ring-brand-500 focus:border-brand-500 block w-full sm:text-sm border-slate-300 rounded-md py-2 px-3 border"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-slate-700">Telefono numeris</label>
                  <div class="mt-1 relative rounded-md shadow-sm">
                    <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Phone class="h-5 w-5 text-slate-400" />
                    </div>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      class="focus:ring-brand-500 focus:border-brand-500 block w-full pl-10 sm:text-sm border-slate-300 rounded-md py-2 border"
                    />
                  </div>
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label class="block text-sm font-medium text-slate-700">Sritis / Profesija</label>
                  <div class="mt-1 relative rounded-md shadow-sm">
                    <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Briefcase class="h-5 w-5 text-slate-400" />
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
                  <label class="block text-sm font-medium text-slate-700">Valandinis įkainis (€)</label>
                  <div class="mt-1 relative rounded-md shadow-sm">
                    <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <DollarSign class="h-5 w-5 text-slate-400" />
                    </div>
                    <input
                      type="number"
                      min="1"
                      step="0.5"
                      required
                      value={hourlyRate}
                      onChange={(e) => setHourlyRate(e.target.value)}
                      class="focus:ring-brand-500 focus:border-brand-500 block w-full pl-10 sm:text-sm border-slate-300 rounded-md py-2 border"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label class="block text-sm font-medium text-slate-700">Aprašymas</label>
                <textarea
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  class="mt-1 focus:ring-brand-500 focus:border-brand-500 block w-full sm:text-sm border-slate-300 rounded-md py-2 px-3 border"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-slate-700 mb-2">Darbų nuotraukos</label>
                <div class="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-slate-300 border-dashed rounded-md hover:bg-slate-50 transition-colors relative">
                  <div class="space-y-1 text-center">
                    <UploadCloud class="mx-auto h-12 w-12 text-slate-400" />
                    <div class="flex text-sm text-slate-600 justify-center">
                      <label htmlFor="profile-file-upload" class="relative cursor-pointer bg-white rounded-md font-medium text-brand-600 hover:text-brand-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-brand-500">
                        <span>Įkelti failus</span>
                        <input id="profile-file-upload" type="file" class="sr-only" multiple accept="image/*" onChange={handleFileChange} />
                      </label>
                      <p class="pl-1">arba nutempkite čia</p>
                    </div>
                    <p class="text-xs text-slate-500">PNG, JPG, GIF iki 10MB</p>
                  </div>
                </div>
                
                {portfolioImages.length > 0 && (
                  <div class="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {portfolioImages.map((img, idx) => (
                      <div key={idx} class="relative group aspect-square">
                        <img src={img} alt={`Portfolio ${idx}`} class="w-full h-full object-cover rounded-lg border border-slate-200" />
                        <button 
                          type="button"
                          onClick={() => removeImage(idx)}
                          class="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                        >
                          <X class="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {error && (
          <div class="text-red-700 text-sm bg-red-50 p-4 rounded-lg border border-red-200">
            {error}
          </div>
        )}

        <div class="flex justify-end gap-4">
          <button
            type="button"
            onClick={onCancel}
            class="px-6 py-2.5 border border-slate-300 rounded-lg shadow-sm text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 transition-colors"
          >
            Atšaukti
          </button>
          <button
            type="submit"
            class="flex items-center gap-2 px-6 py-2.5 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 transition-colors"
          >
            <Save class="w-4 h-4" />
            Išsaugoti pakeitimus
          </button>
        </div>
      </form>
    </div>
  );
};
