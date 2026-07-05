export type Language = 
  | 'en' | 'hi' | 'te' | 'ta' | 'kn' | 'ml' | 'fr' | 'es'
  | 'as' | 'bn' | 'brx' | 'doi' | 'gu' | 'ks' | 'kok' | 'mai' 
  | 'mni' | 'mr' | 'ne' | 'or' | 'pa' | 'sa' | 'sat' | 'sd' | 'ur';

export type ActiveTab = 
  | 'dashboard'
  | 'scanner'
  | 'assistant'
  | 'marketplace'
  | 'pickup'
  | 'reports'
  | 'community'
  | 'education'
  | 'rewards'
  | 'profile'
  | 'settings'
  | 'help';

export interface UserProfile {
  fullName: string;
  email: string;
  phone: string;
  age: string;
  country: string;
  city: string;
  language: Language;
  accessibility: {
    largeText: boolean;
    highContrast: boolean;
    screenReader: boolean;
    voiceControl: boolean;
    colorBlind: boolean;
  };
  theme: 'light' | 'dark';
  profilePhoto?: string;
  newsletter: boolean;
  favoriteTopics: string[];
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  type: 'pickup' | 'challenge' | 'reward' | 'system' | 'community';
  read: boolean;
}

export interface WasteItem {
  id: string;
  name: string;
  category: string;
  action: 'reuse' | 'repair' | 'donate' | 'sell' | 'recycle' | 'compost' | 'dispose';
  pointsEarned: number;
  date: string;
}

export interface MarketplaceItem {
  id: string;
  title: string;
  description: string;
  price: number; // 0 for free/donation
  type: 'sell' | 'donate' | 'upcycled';
  category: string;
  image: string;
  location: string;
}

export interface ChallengeItem {
  id: string;
  title: string;
  description: string;
  participants: number;
  points: number;
  progress: number; // percentage
  daysLeft: number;
  joined: boolean;
}
