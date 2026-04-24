import React, { useState, useMemo } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from 'lucide-react';

interface WorkerScheduleProps {
  busyDates: string[];
  onUpdateDates: (newDates: string[]) => void;
}

export const WorkerSchedule: React.FC<WorkerScheduleProps> = ({ busyDates, onUpdateDates }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const daysInMonth = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const date = new Date(year, month, 1);
    const days = [];
    
    const firstDayIndex = date.getDay();
    for (let i = 0; i < firstDayIndex; i++) {
      days.push(null);
    }

    while (date.getMonth() === month) {
      days.push(new Date(date));
      date.setDate(date.getDate() + 1);
    }
    return days;
  }, [currentMonth]);

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const prevMonth = () => {
    const today = new Date();
    const prev = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1);
    if (prev.getFullYear() >= today.getFullYear() && prev.getMonth() >= today.getMonth()) {
      setCurrentMonth(prev);
    }
  };

  const formatDate = (d: Date) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const isPast = (d: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return d < today;
  };

  const toggleDate = (d: Date) => {
    if (isPast(d)) return;
    const dateStr = formatDate(d);
    
    if (busyDates.includes(dateStr)) {
      onUpdateDates(busyDates.filter(date => date !== dateStr));
    } else {
      onUpdateDates([...busyDates, dateStr].sort());
    }
  };

  const monthNames = ["Sausis", "Vasaris", "Kovas", "Balandis", "Gegužė", "Birželis", "Liepa", "Rugpjūtis", "Rugsėjis", "Spalis", "Lapkritis", "Gruodis"];

  return (
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="mb-8">
        <h1 class="text-2xl font-bold text-slate-900">Mano tvarkaraštis</h1>
        <p class="text-slate-500 mt-1">Pažymėkite dienas, kai esate užimtas ir negalite priimti naujų užsakymų.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div class="md:col-span-2 bg-white border border-slate-200 rounded-xl shadow-sm p-6">
          <div class="flex items-center justify-between mb-6">
            <button onClick={prevMonth} class="p-2 hover:bg-slate-100 rounded-full text-slate-600 transition-colors">
              <ChevronLeft class="w-5 h-5" />
            </button>
            <h4 class="text-lg font-semibold text-slate-800">
              {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
            </h4>
            <button onClick={nextMonth} class="p-2 hover:bg-slate-100 rounded-full text-slate-600 transition-colors">
              <ChevronRight class="w-5 h-5" />
            </button>
          </div>

          <div class="grid grid-cols-7 gap-2 text-center mb-4">
            {['Se', 'Pr', 'An', 'Tr', 'Ke', 'Pe', 'Še'].map(day => (
              <div key={day} class="text-sm font-medium text-slate-500">{day}</div>
            ))}
          </div>

          <div class="grid grid-cols-7 gap-2">
            {daysInMonth.map((d, i) => {
              if (!d) return <div key={`empty-${i}`} class="h-12"></div>;
              
              const dateStr = formatDate(d);
              const busy = busyDates.includes(dateStr);
              const past = isPast(d);

              let baseClasses = "h-12 w-full flex items-center justify-center text-sm rounded-lg transition-all border ";
              
              if (past) {
                baseClasses += "text-slate-300 border-transparent cursor-not-allowed bg-slate-50";
              } else if (busy) {
                baseClasses += "bg-red-50 text-red-600 border-red-200 hover:bg-red-100 cursor-pointer font-medium";
              } else {
                baseClasses += "text-slate-700 border-slate-200 hover:border-brand-400 hover:text-brand-600 cursor-pointer";
              }

              return (
                <button
                  key={dateStr}
                  disabled={past}
                  onClick={() => toggleDate(d)}
                  class={baseClasses}
                  title={busy ? "Pažymėta kaip užimta (Spustelėkite, kad atlaisvintumėte)" : "Laisva (Spustelėkite, kad pažymėtumėte užimta)"}
                >
                  {d.getDate()}
                </button>
              );
            })}
          </div>
          
          <div class="mt-6 flex items-center justify-center gap-6 text-sm text-slate-600 border-t border-slate-100 pt-4">
            <div class="flex items-center gap-2">
              <div class="w-4 h-4 rounded border border-slate-200"></div> Laisva
            </div>
            <div class="flex items-center gap-2">
              <div class="w-4 h-4 rounded bg-red-50 border border-red-200"></div> Užimta
            </div>
          </div>
        </div>

        <div class="md:col-span-1">
          <div class="bg-white border border-slate-200 rounded-xl shadow-sm p-6 sticky top-24">
            <div class="flex items-center gap-2 mb-4">
              <CalendarIcon class="w-5 h-5 text-brand-600" />
              <h3 class="font-semibold text-slate-900">Užimtos datos</h3>
            </div>
            
            {busyDates.length === 0 ? (
              <p class="text-sm text-slate-500">Jūs neturite pažymėtų užimtų datų. Klientai gali jus užsakyti bet kuriai dienai.</p>
            ) : (
              <div class="space-y-2 max-h-[60vh] overflow-y-auto pr-2">
                {busyDates.map(date => (
                  <div key={date} class="flex items-center justify-between bg-slate-50 border border-slate-100 px-3 py-2 rounded-lg text-sm">
                    <span class="font-medium text-slate-700">{date}</span>
                    <button 
                      onClick={() => onUpdateDates(busyDates.filter(d => d !== date))}
                      class="text-slate-400 hover:text-red-500 transition-colors"
                      title="Pašalinti"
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
    </div>
  );
};
