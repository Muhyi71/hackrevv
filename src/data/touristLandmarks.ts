// Tourist Landmarks and Famous Places in Hyderabad
export interface TouristLandmark {
  id: string;
  name: string;
  category: 'monument' | 'religious' | 'shopping' | 'entertainment' | 'restaurant' | 'park' | 'museum';
  latitude: number;
  longitude: number;
  description: string;
  timings?: string;
  entryFee?: string;
  rating?: number;
  nearbyRoute?: string;
}

export const touristLandmarks: TouristLandmark[] = [
  // Historic Monuments
  {
    id: 'landmark-1',
    name: 'Charminar',
    category: 'monument',
    latitude: 17.3616,
    longitude: 78.4747,
    description: 'Iconic 16th-century mosque with four grand arches and minarets. Symbol of Hyderabad.',
    timings: '9:30 AM - 5:30 PM',
    entryFee: 'Free (₹5 to climb minarets)',
    rating: 4.5,
    nearbyRoute: '12'
  },
  {
    id: 'landmark-2',
    name: 'Golconda Fort',
    category: 'monument',
    latitude: 17.3833,
    longitude: 78.4011,
    description: 'Historic 13th-century fort complex famous for acoustics and evening light & sound show.',
    timings: '9:00 AM - 5:30 PM',
    entryFee: '₹25 (Indians), ₹300 (Foreigners)',
    rating: 4.6,
    nearbyRoute: '23'
  },
  {
    id: 'landmark-3',
    name: 'Qutb Shahi Tombs',
    category: 'monument',
    latitude: 17.3933,
    longitude: 78.3906,
    description: 'Beautiful Indo-Persian architecture tombs of Qutb Shahi rulers.',
    timings: '9:30 AM - 4:30 PM (Closed on Friday)',
    entryFee: '₹25 (Indians), ₹300 (Foreigners)',
    rating: 4.3,
    nearbyRoute: '23'
  },
  {
    id: 'landmark-4',
    name: 'Chowmahalla Palace',
    category: 'monument',
    latitude: 17.3605,
    longitude: 78.4733,
    description: 'Opulent palace complex showcasing Nizami grandeur and heritage.',
    timings: '10:00 AM - 5:00 PM (Closed on Friday)',
    entryFee: '₹80 (Indians), ₹200 (Foreigners)',
    rating: 4.4,
    nearbyRoute: '12'
  },

  // Religious Places
  {
    id: 'landmark-5',
    name: 'Birla Mandir',
    category: 'religious',
    latitude: 17.4062,
    longitude: 78.4691,
    description: 'White marble Hindu temple on hilltop with panoramic city views.',
    timings: '7:00 AM - 12:00 PM, 3:00 PM - 9:00 PM',
    entryFee: 'Free',
    rating: 4.5,
    nearbyRoute: '12'
  },
  {
    id: 'landmark-6',
    name: 'Mecca Masjid',
    category: 'religious',
    latitude: 17.3609,
    longitude: 78.4738,
    description: 'One of the largest mosques in India, built with bricks from Mecca.',
    timings: 'Open all day (Non-prayer times for tourists)',
    entryFee: 'Free',
    rating: 4.3,
    nearbyRoute: '12'
  },

  // Entertainment & Shopping
  {
    id: 'landmark-7',
    name: 'Hussain Sagar Lake',
    category: 'park',
    latitude: 17.4240,
    longitude: 78.4687,
    description: 'Heart-shaped lake with Buddha statue, boat rides, and Necklace Road.',
    timings: 'Open 24 hours',
    entryFee: 'Free (Boat rides: ₹50-100)',
    rating: 4.2,
    nearbyRoute: '12'
  },
  {
    id: 'landmark-8',
    name: 'Ramoji Film City',
    category: 'entertainment',
    latitude: 17.2544,
    longitude: 78.6808,
    description: "World's largest film studio complex with guided tours and shows.",
    timings: '9:00 AM - 5:30 PM',
    entryFee: '₹1,150 onwards',
    rating: 4.7,
    nearbyRoute: '23'
  },
  {
    id: 'landmark-9',
    name: 'Laad Bazaar',
    category: 'shopping',
    latitude: 17.3614,
    longitude: 78.4752,
    description: 'Famous old market for bangles, pearls, and traditional items near Charminar.',
    timings: '11:00 AM - 9:00 PM',
    entryFee: 'Free',
    rating: 4.1,
    nearbyRoute: '12'
  },
  {
    id: 'landmark-10',
    name: 'Inorbit Mall',
    category: 'shopping',
    latitude: 17.4374,
    longitude: 78.3866,
    description: 'Modern shopping mall with international brands, food court, and multiplex.',
    timings: '10:00 AM - 10:00 PM',
    entryFee: 'Free',
    rating: 4.3,
    nearbyRoute: '45A'
  },

  // Museums & Culture
  {
    id: 'landmark-11',
    name: 'Salar Jung Museum',
    category: 'museum',
    latitude: 17.3714,
    longitude: 78.4803,
    description: 'One of India\'s largest museums with art, sculptures, and artifacts.',
    timings: '10:00 AM - 5:00 PM (Closed on Friday)',
    entryFee: '₹50 (Indians), ₹500 (Foreigners)',
    rating: 4.4,
    nearbyRoute: '12'
  },
  {
    id: 'landmark-12',
    name: 'Nehru Zoological Park',
    category: 'entertainment',
    latitude: 17.3505,
    longitude: 78.4513,
    description: 'Large zoo with diverse wildlife, lion safari, and butterfly park.',
    timings: '8:30 AM - 5:00 PM (Closed on Monday)',
    entryFee: '₹60 (Adults), ₹40 (Children)',
    rating: 4.2,
    nearbyRoute: '23'
  },

  // Parks & Recreation
  {
    id: 'landmark-13',
    name: 'Lumbini Park',
    category: 'park',
    latitude: 17.4180,
    longitude: 78.4694,
    description: 'Urban park on Hussain Sagar with musical fountain and boat rides.',
    timings: '9:00 AM - 9:00 PM',
    entryFee: '₹10 (Park), ₹50 (Fountain show)',
    rating: 4.0,
    nearbyRoute: '12'
  },
  {
    id: 'landmark-14',
    name: 'KBR National Park',
    category: 'park',
    latitude: 17.4141,
    longitude: 78.4082,
    description: 'Urban forest reserve with jogging track, peacocks, and wildlife.',
    timings: '5:30 AM - 9:00 AM, 3:00 PM - 6:30 PM',
    entryFee: 'Free',
    rating: 4.5,
    nearbyRoute: '45A'
  },

  // Modern Attractions
  {
    id: 'landmark-15',
    name: 'Cyber Towers',
    category: 'monument',
    latitude: 17.4435,
    longitude: 78.3772,
    description: 'Iconic IT landmark representing Hyderabad\'s tech boom.',
    timings: 'External viewing only',
    entryFee: 'Free',
    rating: 3.9,
    nearbyRoute: '45A'
  },
  {
    id: 'landmark-16',
    name: 'Wonderla Amusement Park',
    category: 'entertainment',
    latitude: 17.2988,
    longitude: 78.1764,
    description: 'Large amusement park with thrilling rides and water park.',
    timings: '11:00 AM - 6:00 PM',
    entryFee: '₹1,099 onwards',
    rating: 4.4,
    nearbyRoute: '23'
  },

  // Food & Dining Landmarks
  {
    id: 'landmark-17',
    name: 'Paradise Biryani',
    category: 'restaurant',
    latitude: 17.4400,
    longitude: 78.4755,
    description: 'Legendary restaurant famous for authentic Hyderabadi Biryani.',
    timings: '11:00 AM - 11:00 PM',
    entryFee: 'Meal for two: ₹600-800',
    rating: 4.2,
    nearbyRoute: '45A'
  },
  {
    id: 'landmark-18',
    name: 'Bawarchi Restaurant',
    category: 'restaurant',
    latitude: 17.3900,
    longitude: 78.4950,
    description: 'Popular spot for authentic Hyderabadi cuisine and biryani.',
    timings: '11:00 AM - 11:00 PM',
    entryFee: 'Meal for two: ₹500-700',
    rating: 4.1,
    nearbyRoute: '12'
  },

  // Additional Points of Interest
  {
    id: 'landmark-19',
    name: 'Necklace Road',
    category: 'park',
    latitude: 17.4240,
    longitude: 78.4687,
    description: 'Scenic lakeside promenade with restaurants, parks, and sunset views.',
    timings: 'Open 24 hours',
    entryFee: 'Free',
    rating: 4.3,
    nearbyRoute: '12'
  },
  {
    id: 'landmark-20',
    name: 'Shilparamam',
    category: 'shopping',
    latitude: 17.4536,
    longitude: 78.3865,
    description: 'Arts & crafts village showcasing Indian handicrafts and culture.',
    timings: '10:30 AM - 8:30 PM',
    entryFee: '₹50 (Adults), ₹25 (Children)',
    rating: 4.2,
    nearbyRoute: '45A'
  }
];

// Function to get landmarks by category
export const getLandmarksByCategory = (category: string): TouristLandmark[] => {
  return touristLandmarks.filter(landmark => landmark.category === category);
};

// Function to get landmarks near a route
export const getLandmarksByRoute = (routeNumber: string): TouristLandmark[] => {
  return touristLandmarks.filter(landmark => landmark.nearbyRoute === routeNumber);
};

// Function to get landmarks within radius (in km)
export const getLandmarksNearby = (
  latitude: number,
  longitude: number,
  radiusKm: number = 2
): TouristLandmark[] => {
  return touristLandmarks.filter(landmark => {
    const distance = calculateDistance(latitude, longitude, landmark.latitude, landmark.longitude);
    return distance <= radiusKm;
  });
};

// Calculate distance between two points using Haversine formula
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}

// Get category icon
export const getCategoryIcon = (category: string): string => {
  const icons: { [key: string]: string } = {
    monument: '🏛️',
    religious: '🛕',
    shopping: '🛍️',
    entertainment: '🎢',
    restaurant: '🍽️',
    park: '🌳',
    museum: '🏛️'
  };
  return icons[category] || '📍';
};

// Get category color
export const getCategoryColor = (category: string): string => {
  const colors: { [key: string]: string } = {
    monument: '#8B5CF6',
    religious: '#F59E0B',
    shopping: '#10B981',
    entertainment: '#EC4899',
    restaurant: '#EF4444',
    park: '#059669',
    museum: '#3B82F6'
  };
  return colors[category] || '#6B7280';
};
