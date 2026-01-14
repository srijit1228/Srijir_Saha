import { Hospital, TrafficSignal, SignalState, StartingZone } from './types';

// Strategic Ambulance Starting Points (West Bengal Context)
export const STARTING_ZONES: StartingZone[] = [
  { 
    id: 'north_nh2', 
    name: 'Dankuni Toll Plaza', 
    district: 'Hooghly (North)', 
    highwayName: 'NH-19 (Old NH2)', 
    location: [22.6844, 88.2981] 
  },
  { 
    id: 'south_kona', 
    name: 'Santragachi Station', 
    district: 'Howrah (South)', 
    highwayName: 'Kona Expressway', 
    location: [22.5815, 88.2750] 
  },
  { 
    id: 'north_kalyani', 
    name: 'Kalyani More', 
    district: 'Nadia', 
    highwayName: 'Kalyani Expressway', 
    location: [22.9567, 88.4552] 
  },
  { 
    id: 'dankuni_belghoria', 
    name: 'Dakshineswar Approach', 
    district: 'North 24 Pgs', 
    highwayName: 'Belghoria Expressway', 
    location: [22.6560, 88.3610] 
  },
  { 
    id: 'east_basanti', 
    name: 'Ghatakpukur', 
    district: 'South 24 Pgs', 
    highwayName: 'Basanti Highway', 
    location: [22.5025, 88.5480] 
  },
  { 
    id: 'city_center', 
    name: 'Science City', 
    district: 'Kolkata', 
    highwayName: 'EM Bypass', 
    location: [22.5395, 88.3960] 
  }
];

// Top Hospitals in West Bengal (Kolkata & Greater Areas)
export const MOCK_HOSPITALS: Hospital[] = [
  // Government Hospitals
  { id: 'g1', name: 'IPGMER & SSKM Hospital (PG)', type: 'Government', distance: 8.5, time: 14, rating: 4.8, location: [22.5390, 88.3440] },
  { id: 'g2', name: 'Medical College Kolkata', type: 'Government', distance: 10.2, time: 20, rating: 4.7, location: [22.5735, 88.3620] },
  { id: 'g3', name: 'NRS Medical College', type: 'Government', distance: 7.5, time: 15, rating: 4.5, location: [22.5530, 88.3680] },
  { id: 'g4', name: 'R.G. Kar Medical College', type: 'Government', distance: 12.0, time: 25, rating: 4.3, location: [22.6040, 88.3780] },
  { id: 'g5', name: 'Calcutta National Medical College', type: 'Government', distance: 6.8, time: 12, rating: 4.4, location: [22.5450, 88.3720] },
  { id: 'g6', name: 'Bangur Institute of Neurosciences', type: 'Government', distance: 8.6, time: 15, rating: 4.9, location: [22.5380, 88.3430] },
  { id: 'g7', name: 'School of Tropical Medicine', type: 'Government', distance: 10.1, time: 20, rating: 4.6, location: [22.5740, 88.3610] },
  { id: 'g8', name: 'Sambhu Nath Pandit Hospital', type: 'Government', distance: 9.0, time: 18, rating: 4.2, location: [22.5350, 88.3480] },
  { id: 'g9', name: 'Chittaranjan National Cancer Institute', type: 'Government', distance: 11.0, time: 22, rating: 4.8, location: [22.5320, 88.3480] },
  { id: 'g10', name: 'ID & BG Hospital', type: 'Government', distance: 9.5, time: 18, rating: 4.1, location: [22.5640, 88.3980] },
  { id: 'g11', name: 'Howrah District Hospital', type: 'Government', distance: 15.5, time: 35, rating: 4.0, location: [22.5920, 88.3360] },
  { id: 'g12', name: 'M.R. Bangur Hospital', type: 'Government', distance: 14.0, time: 28, rating: 4.3, location: [22.5020, 88.3450] },
  { id: 'g13', name: 'Vidyasagar S.G. Hospital', type: 'Government', distance: 13.5, time: 26, rating: 4.0, location: [22.4980, 88.3200] },
  { id: 'g14', name: 'JNM Hospital, Kalyani', type: 'Government', distance: 45.0, time: 60, rating: 4.4, location: [22.9750, 88.4340] },
  { id: 'g15', name: 'ESI Hospital Maniktala', type: 'Government', distance: 8.0, time: 16, rating: 4.0, location: [22.5800, 88.3800] },
  { id: 'g16', name: 'Lady Dufferin Victoria', type: 'Government', distance: 10.5, time: 21, rating: 4.1, location: [22.5680, 88.3700] },
  { id: 'g17', name: 'Kolkata Police Hospital', type: 'Government', distance: 9.2, time: 19, rating: 4.2, location: [22.5340, 88.3480] },
  { id: 'g18', name: 'Garden Reach State General', type: 'Government', distance: 16.0, time: 32, rating: 3.8, location: [22.5400, 88.2900] },
  { id: 'g19', name: 'Dr. B.C. Roy Post Graduate Institute', type: 'Government', distance: 9.0, time: 18, rating: 4.5, location: [22.5700, 88.4000] },

  // Private Hospitals
  { id: 'p1', name: 'Apollo Gleneagles Hospitals', type: 'Private', distance: 6.5, time: 12, rating: 4.8, location: [22.5750, 88.4050] },
  { id: 'p2', name: 'Fortis Hospital, Anandapur', type: 'Private', distance: 4.2, time: 8, rating: 4.7, location: [22.5180, 88.4000] },
  { id: 'p3', name: 'AMRI Hospitals, Dhakuria', type: 'Private', distance: 8.0, time: 15, rating: 4.5, location: [22.5080, 88.3600] },
  { id: 'p4', name: 'Medica Superspecialty Hospital', type: 'Private', distance: 4.5, time: 9, rating: 4.7, location: [22.5080, 88.4090] },
  { id: 'p5', name: 'Rabindranath Tagore (RTIICS)', type: 'Private', distance: 5.0, time: 10, rating: 4.8, location: [22.4930, 88.4020] },
  { id: 'p6', name: 'Ruby General Hospital', type: 'Private', distance: 3.8, time: 7, rating: 4.3, location: [22.5130, 88.4030] },
  { id: 'p7', name: 'Desun Hospital', type: 'Private', distance: 4.0, time: 8, rating: 4.4, location: [22.5150, 88.4020] },
  { id: 'p8', name: 'Peerless Hospital', type: 'Private', distance: 6.0, time: 12, rating: 4.3, location: [22.4830, 88.3970] },
  { id: 'p9', name: 'Woodlands Multispeciality', type: 'Private', distance: 10.5, time: 20, rating: 4.8, location: [22.5320, 88.3320] },
  { id: 'p10', name: 'Belle Vue Clinic', type: 'Private', distance: 9.5, time: 18, rating: 4.6, location: [22.5440, 88.3530] },
  { id: 'p11', name: 'CMRI (Calcutta Medical Research)', type: 'Private', distance: 11.0, time: 22, rating: 4.5, location: [22.5330, 88.3280] },
  { id: 'p12', name: 'BM Birla Heart Research', type: 'Private', distance: 11.1, time: 22, rating: 4.9, location: [22.5330, 88.3270] },
  { id: 'p13', name: 'Tata Medical Center', type: 'Private', distance: 12.0, time: 25, rating: 4.9, location: [22.5690, 88.4750] },
  { id: 'p14', name: 'AMRI Hospitals, Salt Lake', type: 'Private', distance: 8.5, time: 16, rating: 4.4, location: [22.5850, 88.4100] },
  { id: 'p15', name: 'ILS Hospitals, Dumdum', type: 'Private', distance: 14.0, time: 30, rating: 4.3, location: [22.6280, 88.4100] },
  { id: 'p16', name: 'Charnock Hospital', type: 'Private', distance: 13.0, time: 28, rating: 4.2, location: [22.6280, 88.4380] },
  { id: 'p17', name: 'Bhagirathi Neotia', type: 'Private', distance: 9.6, time: 19, rating: 4.7, location: [22.5450, 88.3560] },
  { id: 'p18', name: 'Kothari Medical Centre', type: 'Private', distance: 10.8, time: 21, rating: 4.3, location: [22.5310, 88.3300] },
  { id: 'p19', name: 'Iris Hospital', type: 'Private', distance: 12.0, time: 24, rating: 4.1, location: [22.4850, 88.3720] },
  { id: 'p20', name: 'Mercy Hospital', type: 'Private', distance: 9.0, time: 18, rating: 4.2, location: [22.5490, 88.3590] },
];

export const REAL_ROUTE_COORDINATES: [number, number][] = [
  [22.5395, 88.3960], 
  [22.5390, 88.3440], 
];

export const MOCK_SIGNALS: TrafficSignal[] = [
  { id: 's1', name: 'Science City Connector', location: [22.5408, 88.3910], state: SignalState.RED, distanceFromStart: 0.15 },
  { id: 's2', name: 'Park Circus 7 Point', location: [22.5447, 88.3645], state: SignalState.RED, distanceFromStart: 0.50 },
];

export const PATH_D = "M 5 90 Q 25 20 50 50 T 95 10";