import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface SchedulePickerProps {
  busyDates: string[];
  onRangeSelect?: (start: string, end: string) => void;
  readOnly?: boolean;
}

export const SchedulePicker: React.FC<SchedulePickerProps> = ({ busyDates, onRangeSelect, readOnly = false }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectionStart, setSelectionStart] = useState<string | null>(null);
  const [selectionEnd, setSelectionEnd] = useState<string | null>(null);

  const daysInMonth = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const date = new Date(year, month, 1);
    const days = [];
    
    // Pad beginning of month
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
    // Don't allow going to past months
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

  const isBusy = (dateStr: string) => busyDates.includes(dateStr);
  
  const isPast = (d: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return d < today;
  };

  const handleDayClick = (d: Date) => {
    if (readOnly || isPast(d)) return;
    
    const dateStr = formatDate(d);
    if (isBusy(dateStr)) return;

    if (!selectionStart || (selectionStart && selectionEnd)) {
      setSelectionStart(dateStr);
      setSelectionEnd(null);
      if (onRangeSelect) onRangeSelect(dateStr, ''); // Reset end in parent
    } else {
      if (dateStr < selectionStart) {
        setSelectionStart(dateStr);
        if (onRangeSelect) onRangeSelect(dateStr, '');
      } else {
        // Check if there are busy dates in between
        let hasBusy = false;
        let curr = new Date(selectionStart);
        let end = new Date(dateStr);
        while (curr <= end) {
          if (isBusy(formatDate(curr))) {
            hasBusy = true;
            break;
          }
          curr.setDate(curr.getDate() + 1);
        }

        if (!hasBusy) {
          setSelectionEnd(dateStr);
          if (onRangeSelect) onRangeSelect(selectionStart, dateStr);
        } else {
          // If busy dates in between, restart selection
          setSelectionStart(dateStr);
          setSelectionEnd(null);
          if (onRangeSelect) onRangeSelect(dateStr, '');
        }
      }
    }
  };

  const isSelected = (dateStr: string) => {
    if (dateStr === selectionStart || dateStr === selectionEnd) return true;
    if (selectionStart && selectionEnd && dateStr > selectionStart && dateStr < selectionEnd) return true;
    return false;
  };

  const monthNames = ["Sausis", "Vasaris", "Kovas", "Balandis", "Gegužė", "Birželis", "Liepa", "Rugpjūtis", "Rugsėjis", "Spalis", "Lapkritis", "Gruodis"];

  return (
    <div class="bg-white border border-slate-200 rounded-lg p-4">
      <div class="flex items-center justify-between mb-4">
        <button onClick={prevMonth} class="p-1 hover:bg-slate-100 rounded-full text-slate-600">
          <ChevronLeft class="w-5 h-5" />
        </button>
        <h4 class="font-semibold text-slate-800">
          {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
        </h4>
        <button onClick={nextMonth} class="p-1 hover:bg-slate-100 rounded-full text-slate-600">
          <ChevronRight class="w-5 h-5" />
        </button>
      </div>

      <div class="grid grid-cols-7 gap-1 text-center mb-2">
        {['Se', 'Pr', 'An', 'Tr', 'Ke', 'Pe', 'Še'].map(day => (
          <div key={day} class="text-xs font-medium text-slate-500">{day}</div>
        ))}
      </div>

      <div class="grid grid-cols-7 gap-1">
        {daysInMonth.map((d, i) => {
          if (!d) return <div key={`empty-${i}`} class="h-8"></div>;
          
          const dateStr = formatDate(d);
          const busy = isBusy(dateStr);
          const past = isPast(d);
          const selected = isSelected(dateStr);
          const isStart = dateStr === selectionStart;
          const isEnd = dateStr === selectionEnd;

          let baseClasses = "h-8 w-full flex items-center justify-center text-sm rounded-md transition-colors ";
          
          if (past) {
            baseClasses += "text-slate-300 cursor-not-allowed";
          } else if (busy) {
            baseClasses += "bg-red-50 text-red-400 cursor-not-allowed line-through decoration-red-300";
          } else if (selected && !readOnly) {
            baseClasses += "bg-brand-500 text-white font-medium shadow-sm";
            if (isStart && selectionEnd) baseClasses += " rounded-r-none";
            if (isEnd && selectionStart) baseClasses += " rounded-l-none";
            if (!isStart && !isEnd) baseClasses += " rounded-none bg-brand-100 text-brand-800";
          } else {
            baseClasses += readOnly ? "text-slate-700" : "text-slate-700 hover:bg-slate-100 cursor-pointer";
          }

          return (
            <button
              key={dateStr}
              disabled={past || busy || readOnly}
              onClick={() => handleDayClick(d)}
              class={baseClasses}
              title={busy ? "Užimta" : "Laisva"}
            >
              {d.getDate()}
            </button>
          );
        })}
      </div>
      
      <div class="mt-4 flex items-center justify-center gap-4 text-xs text-slate-500">
        {!readOnly && <div class="flex items-center gap-1"><div class="w-3 h-3 rounded-full bg-brand-500"></div> Pasirinkta</div>}
        <div class="flex items-center gap-1"><div class="w-3 h-3 rounded-full bg-red-100 border border-red-200"></div> Užimta</div>
      </div>
    </div>
  );
};
