import { Worker, BookedJob, Message, Trade } from './types';

export const CITIES = [
  "Vilnius", "Kaunas", "Klaipėda", "Šiauliai", "Panevėžys", "Alytus", "Marijampolė", 
  "Mažeikiai", "Jonava", "Utena", "Kėdainiai", "Telšiai", "Tauragė", "Ukmergė",
  "Visaginas", "Plungė", "Kretinga", "Šilutė", "Radviliškis", "Palanga", "Druskininkai",
  "Rokiškis", "Gargždai", "Biržai", "Kuršėnai", "Elektrėnai", "Jurbarkas", "Garliava"
];

// Helper to generate some future dates for mock data
const getFutureDate = (daysAhead: number) => {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().split('T')[0];
};

export const MOCK_WORKERS: Worker[] = [
  {
    id: 'w1',
    name: 'Marius Jonaitis',
    trade: 'Elektros darbai',
    rating: 4.9,
    reviewCount: 124,
    hourlyRate: 65,
    avatarUrl: 'https://picsum.photos/seed/marcus/200/200',
    description: 'Kvalifikuotas elektrikas, turintis daugiau nei 15 metų patirtį gyvenamųjų namų elektros instaliacijos, išmaniųjų namų sistemų ir skydelių atnaujinimo srityse. Pilnai licencijuotas ir apdraustas. Didžiuojuosi švariu, saugiu ir efektyviu darbu.',
    experienceYears: 15,
    availability: 'Laisvas kitą savaitę',
    portfolioImages: [
      'https://picsum.photos/seed/elec1/400/300',
      'https://picsum.photos/seed/elec2/400/300',
      'https://picsum.photos/seed/elec3/400/300'
    ],
    reviews: [
      { id: 'r1', author: 'Rūta T.', rating: 5, date: '2023-10-15', text: 'Marius buvo neįtikėtinai profesionalus. Jis pervedžiojo visą mūsų virtuvės elektrą ir paliko vietą nepriekaištingai švarią. Labai rekomenduoju!' },
      { id: 'r2', author: 'Dovydas L.', rating: 5, date: '2023-09-22', text: 'Pasirodė laiku, viską aiškiai paaiškino, o kaina buvo tiksliai tokia, kokia sutarta. Puikus meistras.' }
    ],
    busyDates: [getFutureDate(1), getFutureDate(2), getFutureDate(3), getFutureDate(7), getFutureDate(8)],
    city: 'Vilnius',
    email: 'marius.jonaitis@pavyzdys.lt',
    phone: '+370 600 12345'
  },
  {
    id: 'w2',
    name: 'Elena Petrauskienė',
    trade: 'Vidaus apdailos darbai',
    rating: 4.7,
    reviewCount: 89,
    hourlyRate: 45,
    avatarUrl: 'https://picsum.photos/seed/elena/200/200',
    description: 'Specializuojuosi kietmedžio, laminato ir plytelių klojime. Dirbu su nedidele, atsidavusia komanda, kad užtikrinčiau, jog jūsų naujos grindys būtų paklotos idealiai lygiai ir atrodytų stulbinančiai.',
    experienceYears: 8,
    availability: 'Laisvas dabar',
    portfolioImages: [
      'https://picsum.photos/seed/floor1/400/300',
      'https://picsum.photos/seed/floor2/400/300'
    ],
    reviews: [
      { id: 'r3', author: 'Mikas B.', rating: 4, date: '2023-11-02', text: 'Gražus darbas klojant mūsų svetainės kietmedį. Užtruko diena ilgiau nei tikėtasi, bet kokybė aukščiausio lygio.' }
    ],
    busyDates: [],
    city: 'Vilnius',
    email: 'elena.p@pavyzdys.lt',
    phone: '+370 611 22334'
  },
  {
    id: 'w3',
    name: 'Tomas "Meistras" Smitas',
    trade: 'Santechnikos darbai',
    rating: 3.8,
    reviewCount: 42,
    hourlyRate: 55,
    avatarUrl: 'https://picsum.photos/seed/tom/200/200',
    description: 'Bendrieji santechnikos remonto ir montavimo darbai. Greitas reagavimo laikas.',
    experienceYears: 5,
    availability: 'Laisvas dabar',
    portfolioImages: [],
    reviews: [
      { id: 'r4', author: 'Jolanta V.', rating: 3, date: '2023-08-10', text: 'Sutvarkė nuotėkį, bet paliko netvarką ir atvyko pavėlavęs.' },
      { id: 'r5', author: 'Kristupas P.', rating: 4, date: '2023-07-05', text: 'Geras darbas, teisinga kaina.' }
    ],
    busyDates: [getFutureDate(5)],
    city: 'Kaunas',
    email: 'tomas.santechnika@pavyzdys.lt',
    phone: '+370 622 33445'
  },
  {
    id: 'w4',
    name: 'Aleksas Čen',
    trade: 'Vidaus apdailos darbai',
    rating: 5.0,
    reviewCount: 210,
    hourlyRate: 40,
    avatarUrl: 'https://picsum.photos/seed/alex/200/200',
    description: 'Į detales orientuotas vidaus ir lauko dažymas. Naudojame aukščiausios kokybės dažus ir garantuojame ryškias linijas bei lygią apdailą. Su jūsų namais elgiamės pagarbiai.',
    experienceYears: 12,
    availability: 'Užimtas',
    portfolioImages: [
      'https://picsum.photos/seed/paint1/400/300',
      'https://picsum.photos/seed/paint2/400/300',
      'https://picsum.photos/seed/paint3/400/300',
      'https://picsum.photos/seed/paint4/400/300'
    ],
    reviews: [
      { id: 'r6', author: 'Amanda R.', rating: 5, date: '2023-11-20', text: 'Aleksas ir jo komanda pakeitė mūsų butą. Jie buvo tylūs, švarūs, o dažymo darbas nepriekaištingas.' }
    ],
    busyDates: [getFutureDate(0), getFutureDate(1), getFutureDate(2), getFutureDate(3), getFutureDate(4), getFutureDate(5)],
    city: 'Kaunas',
    email: 'aleksas.dazo@pavyzdys.lt',
    phone: '+370 633 44556'
  },
  {
    id: 'w5',
    name: 'Robertas Daukšas',
    trade: 'Baldų surinkimas',
    rating: 4.6,
    reviewCount: 75,
    hourlyRate: 60,
    avatarUrl: 'https://picsum.photos/seed/robert/200/200',
    description: 'Individualūs baldai, apdailos darbai ir karkasai. Gaminu daiktus, kurie tarnauja ilgai.',
    experienceYears: 20,
    availability: 'Laisvas kitą savaitę',
    portfolioImages: [
      'https://picsum.photos/seed/carp1/400/300'
    ],
    reviews: [
      { id: 'r7', author: 'Kęstutis H.', rating: 5, date: '2023-10-05', text: 'Pagamintos individualios lentynos mūsų svetainei. Būtent tai, ko norėjome.' }
    ],
    busyDates: [getFutureDate(2), getFutureDate(3)],
    city: 'Klaipėda',
    email: 'robertas.stalius@pavyzdys.lt',
    phone: '+370 644 55667'
  }
];

export const MOCK_BOOKED_JOBS: BookedJob[] = [
  {
    id: 'job1',
    workerId: 'w1',
    workerName: 'Marius Jonaitis',
    clientId: 'guest_1',
    clientName: 'Svečias',
    trade: 'Elektros darbai',
    startDate: getFutureDate(7),
    endDate: getFutureDate(8),
    status: 'Būsimas'
  }
];

export const MOCK_MESSAGES: Message[] = [
  {
    id: 'm1',
    workerId: 'w1',
    workerName: 'Marius Jonaitis',
    clientId: 'guest_1',
    clientName: 'Svečias',
    senderId: 'guest_1',
    text: 'Sveiki, Mariau, man reikia pervedžioti elektrą naujame bute virtuvėje.',
    timestamp: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: 'm2',
    workerId: 'w1',
    workerName: 'Marius Jonaitis',
    clientId: 'guest_1',
    clientName: 'Svečias',
    senderId: 'w1',
    text: 'Sveiki! Tikrai galiu su tuo padėti. Ar turite grindų planą arba žinote, kokius tiksliai prietaisus montuosite?',
    timestamp: new Date(Date.now() - 82400000).toISOString()
  }
];

export const TRADES: Trade[] = [
  'Patalpų remonto darbai',
  'Statybos darbai',
  'Santechnikos darbai',
  'Elektros darbai',
  'Šildymo, vėdinimo ir oro kondicionavimo darbai',
  'Vidaus apdailos darbai',
  'Buitinės technikos pajungimas',
  'Konsultacijos',
  'Valymo paslaugos',
  'Aplinkos tvarkymas ir priežiūra',
  'Baldų surinkimas',
  'Apsaugos darbai'
];
