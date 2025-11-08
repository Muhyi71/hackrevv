# Next Stop - Real-Time Bus Tracking System Setup Guide

## Overview
Next Stop is a comprehensive real-time bus tracking and ETA system designed for Tier-2 cities. It provides live bus tracking, accurate ETAs, congestion alerts, and multilingual support for commuters, conductors, and transport authorities.

## Features

### For Commuters
- 🗺️ Live bus tracking on interactive maps
- ⏱️ Real-time ETA calculations for bus stops
- 🚦 Congestion alerts (Low/Medium/High occupancy)
- 🎨 Color-coded buses (Green for EVs, Blue for pass-holder buses)
- 🔍 Tourist mode with landmarks
- 📱 QR code scanning at bus stops
- 🌐 Multilingual support (English, Hindi, Telugu, Tamil)

### For Conductors
- 📍 Automatic GPS tracking
- 🚌 Trip management (Start/End trips)
- 📊 Occupancy level reporting
- 🚨 Incident reporting (Breakdown, Traffic, Diversion, SOS)
- ⚡ Lightweight, mobile-optimized interface

### For Transport Authorities
- 📈 Real-time fleet monitoring dashboard
- 🗺️ Live map with all active buses
- 📊 Performance analytics and statistics
- 🚨 Incident management system
- 🛣️ Route management (Create, Edit, Delete routes)
- 📱 QR code generation for bus stops

## Technology Stack (100% Free & Open Source)

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Maps**: Leaflet + OpenStreetMap (Free!)
- **Database**: Supabase PostgreSQL (Free tier available)
- **Real-time**: Supabase Realtime subscriptions
- **Authentication**: Supabase Auth with role-based access
- **QR Codes**: qrcode.react + html5-qrcode
- **Icons**: Lucide React

## Prerequisites

1. Node.js 18+ installed
2. A Supabase account (free tier works great)
3. Modern web browser with geolocation support

## Setup Instructions

### Step 1: Environment Variables

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Get these values from your Supabase project settings (Settings > API).

### Step 2: Database Setup

The database schema has already been created via migration. It includes:

- `profiles` - User profiles with role-based access
- `routes` - Bus routes
- `stops` - Bus stop locations
- `route_stops` - Junction table linking routes and stops
- `buses` - Bus fleet information
- `live_bus_locations` - Real-time GPS data
- `trips` - Active and completed trips
- `incidents` - Reported incidents

All tables have Row Level Security (RLS) enabled for secure access.

### Step 3: Create Test Data (Optional)

You can create sample data through the Authority dashboard:

1. Sign up as an Authority user
2. Go to the Routes tab
3. Create routes (e.g., Route 23, Route 45A)
4. Add buses and assign them to routes

Or run this SQL in your Supabase SQL Editor:

```sql
-- Insert sample route
INSERT INTO routes (route_number, route_name, start_location, end_location, color_code)
VALUES ('23', 'City Center - Airport', 'City Center', 'Airport', '#3B82F6');

-- Insert sample stops
INSERT INTO stops (stop_name, latitude, longitude, landmarks)
VALUES
  ('City Center Station', 17.3850, 78.4867, 'Near Central Mall'),
  ('Gandhi Nagar', 17.3900, 78.4900, 'Opposite Gandhi Park'),
  ('Airport Terminal', 17.2403, 78.4294, 'Shamshabad Airport');

-- Get the route and stop IDs, then link them
-- (Replace UUIDs with actual IDs from your database)
INSERT INTO route_stops (route_id, stop_id, stop_sequence, estimated_time_from_start)
VALUES
  ('route-uuid-here', 'stop1-uuid-here', 1, 0),
  ('route-uuid-here', 'stop2-uuid-here', 2, 15),
  ('route-uuid-here', 'stop3-uuid-here', 3, 45);

-- Insert sample bus
INSERT INTO buses (bus_number, route_id, bus_type, capacity)
VALUES ('AP-09-BUS-1234', 'route-uuid-here', 'standard', 50);
```

### Step 4: Install Dependencies

```bash
npm install
```

### Step 5: Run Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### Step 6: Create User Accounts

Create three types of accounts to test all features:

1. **Commuter Account**: For tracking buses and viewing ETAs
2. **Conductor Account**: For GPS tracking and reporting incidents
3. **Authority Account**: For fleet management and analytics

## User Roles

### Commuter
- View live bus locations on map
- See ETA for bus stops
- Check bus occupancy levels
- Scan QR codes at bus stops
- Switch between languages
- Enable tourist mode for landmarks

### Conductor
- Start and end trips
- Automatic GPS location tracking
- Update occupancy levels (Low/Medium/High)
- Report incidents:
  - Breakdown
  - Traffic Jam
  - Route Diversion
  - SOS Emergency

### Authority
- Monitor entire fleet in real-time
- View statistics dashboard
- Manage routes (Create/Edit/Delete)
- Handle incident reports
- Generate QR codes for bus stops
- View historical data

## How GPS Tracking Works

1. Conductor logs in and selects a route and bus
2. Starts a trip
3. Browser requests geolocation permission
4. GPS location is automatically sent to database every few seconds
5. Commuters see the bus moving on the map in real-time
6. ETAs are calculated based on current location and speed

## QR Code System

1. Authority generates QR codes for each route
2. QR codes are printed and placed at bus stops
3. Commuters scan QR code with their phone
4. App opens and shows live buses for that route
5. No app installation required for basic QR functionality

## Multilingual Support

The app supports 4 languages:
- English (en)
- Hindi (hi)
- Telugu (te)
- Tamil (ta)

Users can switch languages using the language selector in the header.

## Production Deployment

### Build for Production

```bash
npm run build
```

### Deploy to Vercel (Recommended)

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Deploy to Netlify

1. Push code to GitHub
2. Import project in Netlify
3. Add environment variables
4. Build command: `npm run build`
5. Publish directory: `dist`

## Performance Optimization

- GPS updates are throttled to save bandwidth
- Map tiles are cached by OpenStreetMap
- Real-time subscriptions only for active views
- Lazy loading for dashboard components
- Optimized bundle size with Vite

## Security Features

- Row Level Security (RLS) on all database tables
- Role-based access control
- JWT authentication via Supabase
- Secure password hashing
- HTTPS required for geolocation
- No API keys exposed in frontend code

## Browser Compatibility

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers with geolocation support

## Troubleshooting

### GPS Not Working
- Ensure HTTPS is enabled (required for geolocation)
- Check browser permissions for location access
- Try on mobile device for better GPS accuracy

### Real-time Updates Not Showing
- Check Supabase Realtime is enabled in project settings
- Verify network connection
- Check browser console for errors

### QR Scanner Not Working
- Ensure camera permissions are granted
- Use HTTPS (required for camera access)
- Try a different browser

## Support

For issues or questions:
1. Check the browser console for errors
2. Verify environment variables are set correctly
3. Ensure database migrations ran successfully
4. Check Supabase project status

## License

This project is open source and built with 100% free technologies.

## Credits

Built with:
- React + TypeScript
- Supabase (Database + Auth + Realtime)
- Leaflet + OpenStreetMap (Free maps!)
- Tailwind CSS
- Lucide Icons
