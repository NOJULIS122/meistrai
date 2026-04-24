export type Trade = 
  | 'Patalpų remonto darbai' 
  | 'Statybos darbai' 
  | 'Santechnikos darbai' 
  | 'Elektros darbai' 
  | 'Šildymo, vėdinimo ir oro kondicionavimo darbai' 
  | 'Vidaus apdailos darbai' 
  | 'Buitinės technikos pajungimas' 
  | 'Konsultacijos' 
  | 'Valymo paslaugos' 
  | 'Aplinkos tvarkymas ir priežiūra' 
  | 'Baldų surinkimas' 
  | 'Apsaugos darbai';

export interface User {
  id: string;
  username: string;
  email: string;
  city: string;
  zipcode: string;
  role: 'klientas' | 'meistras';
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  date: string;
  text: string;
}

export interface Worker {
  id: string;
  name: string;
  trade: Trade;
  rating: number;
  reviewCount: number;
  hourlyRate: number;
  avatarUrl: string;
  description: string;
  experienceYears: number;
  portfolioImages: string[];
  reviews: Review[];
  availability: 'Laisvas dabar' | 'Laisvas kitą savaitę' | 'Užimtas';
  busyDates: string[]; // Array of YYYY-MM-DD strings
  city: string;
  email: string;
  phone: string;
}

export interface BookedJob {
  id: string;
  workerId: string;
  workerName: string;
  clientId: string;
  clientName: string;
  trade: Trade;
  startDate: string;
  endDate: string;
  status: 'Būsimas' | 'Vykdomas' | 'Užbaigtas';
}

export interface Message {
  id: string;
  workerId: string;
  workerName: string;
  clientId: string;
  clientName: string;
  senderId: string; // ID of the user who sent the message
  text: string;
  timestamp: string;
}
