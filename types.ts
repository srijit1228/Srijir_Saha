export interface Hospital {
  id: string;
  name: string;
  type: 'Government' | 'Private';
  distance: number; // in km
  time: number; // in minutes
  rating: number;
  location: [number, number]; // Lat, Lng
}

export enum SignalState {
  RED = 'RED',
  YELLOW = 'YELLOW',
  GREEN = 'GREEN',
  LOCKED = 'LOCKED' // All red for cross traffic
}

export interface TrafficSignal {
  id: string;
  location: [number, number]; // Lat, Lng
  state: SignalState;
  distanceFromStart: number; // Percentage of route
  name: string;
}

export enum AppState {
  IDLE = 'IDLE',
  SELECTING_DESTINATION = 'SELECTING_DESTINATION',
  NAVIGATING = 'NAVIGATING',
  COMPLETED = 'COMPLETED'
}

export interface BroadcastMessage {
  id: string;
  originalText: string;
  aiOptimizedText: string;
  timestamp: Date;
}

export interface StartingZone {
  id: string;
  name: string;
  district: string;
  highwayName: string; // Expected highway (NH2, Kona, etc.)
  location: [number, number];
}