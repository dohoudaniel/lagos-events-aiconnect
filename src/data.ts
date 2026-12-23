// Sample events for the demo. They are invented, and the page says so.

export const CATEGORIES = ['ai', 'backend', 'cloud', 'design', 'startup', 'web3'] as const;
export type Category = (typeof CATEGORIES)[number];

export type TechEvent = {
  id: string;
  title: string;
  category: Category;
  date: string; // YYYY-MM-DD, Lagos time
  area: string;
  priceNaira: number; // 0 means free
  seatsLeft: number;
};

export const SAMPLE_EVENTS: TechEvent[] = [
  { id: 'evt-01', title: 'Django in Production', category: 'backend', date: '2027-01-16', area: 'Yaba', priceNaira: 0, seatsLeft: 40 },
  { id: 'evt-02', title: 'Building with AI Agents', category: 'ai', date: '2027-01-23', area: 'Victoria Island', priceNaira: 5000, seatsLeft: 3 },
  { id: 'evt-03', title: 'Postgres Performance Clinic', category: 'backend', date: '2027-01-30', area: 'Ikeja', priceNaira: 3000, seatsLeft: 0 },
  { id: 'evt-04', title: 'Founders Demo Night', category: 'startup', date: '2027-02-06', area: 'Lekki', priceNaira: 0, seatsLeft: 60 },
  { id: 'evt-05', title: 'Cloud Costs for Small Teams', category: 'cloud', date: '2027-02-13', area: 'Yaba', priceNaira: 2500, seatsLeft: 25 },
  { id: 'evt-06', title: 'Voice AI for Nigerian Languages', category: 'ai', date: '2027-02-20', area: 'Yaba', priceNaira: 0, seatsLeft: 18 },
  { id: 'evt-07', title: 'Design Systems Workshop', category: 'design', date: '2027-02-27', area: 'Ikoyi', priceNaira: 7500, seatsLeft: 12 },
  { id: 'evt-08', title: 'Smart Contracts 101', category: 'web3', date: '2027-03-06', area: 'Lekki', priceNaira: 0, seatsLeft: 30 },
];
