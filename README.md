# Next Stop 🚌 - Real-Time Bus Tracking System

A professional, production-ready real-time bus tracking and ETA system built specifically for Tier-2 cities. Features live GPS tracking, accurate ETAs, congestion alerts, QR code access, and multilingual support.

## 🌟 Key Features

### For Commuters
- **Live Bus Tracking**: Real-time bus locations on interactive OpenStreetMap
- **Accurate ETAs**: Stop-wise estimated time of arrival
- **Congestion Alerts**: Color-coded occupancy levels (Low/Medium/High)
- **Bus Types**: Visual indicators for Electric (Green), Pass Holder (Blue), and Standard buses
- **Tourist Mode**: View nearby landmarks and points of interest
- **QR Code Access**: Scan codes at bus stops for instant information
- **Multilingual**: Support for English, Hindi, Telugu, and Tamil
- **No App Required**: Access via QR codes works without installation

### For Conductors
- **Automatic GPS Tracking**: Location sent automatically at intervals
- **Trip Management**: Easy start/end trip functionality
- **Occupancy Reporting**: Update passenger load in real-time
- **Incident Reporting**: Report breakdowns, traffic, diversions, or emergencies
- **SOS Feature**: Emergency alerts with location to authorities
- **Lightweight Interface**: Mobile-optimized for low-bandwidth areas

### For Transport Authorities
- **Live Fleet Dashboard**: Monitor all buses in real-time
- **Analytics & Statistics**: Total buses, active fleet, incident tracking
- **Route Management**: Create, edit, and manage bus routes
- **Incident Management**: Track and resolve reported incidents
- **QR Code Generator**: Create printable QR codes for bus stops
- **Performance Metrics**: Historical data and analytics

## 🛠️ Technology Stack (100% Free & Open Source)

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Maps**: Leaflet + OpenStreetMap (Free!)
- **Database**: Supabase PostgreSQL
- **Real-time**: Supabase Realtime subscriptions
- **Authentication**: Supabase Auth with RLS
- **QR Codes**: qrcode.react + html5-qrcode
- **Icons**: Lucide React
- **Geolocation**: Browser Geolocation API

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- Supabase account (free tier works)
- Modern browser with geolocation support

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd next-stop
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**

Create a `.env` file in the root directory:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Get these from your Supabase project: Settings > API

4. **Database Setup**

The database schema has been automatically created via migration. It includes:
- User profiles with role-based access (commuter/conductor/authority)
- Routes, stops, and route-stop mappings
- Bus fleet information
- Real-time GPS location tracking
- Trip management
- Incident reporting system

All tables have Row Level Security (RLS) enabled.

5. **Run development server**
```bash
npm run dev
```

6. **Build for production**
```bash
npm run build
```

## 📱 User Roles & Access

### Commuter Account
Sign up as a commuter to:
- View live bus locations
- Check ETAs for your stop
- See bus occupancy levels
- Enable tourist mode
- Scan QR codes at bus stops
- Switch between 4 languages

### Conductor Account
Sign up as a conductor to:
- Start and manage trips
- Enable automatic GPS tracking
- Report occupancy levels
- Submit incident reports
- Trigger SOS alerts

### Authority Account
Sign up as an authority to:
- Monitor entire fleet
- View real-time statistics
- Manage routes and stops
- Handle incident reports
- Generate QR codes for stops
- Access analytics dashboard

## 🗺️ How It Works

### GPS Tracking Flow
1. Conductor logs in and selects route + bus
2. Starts trip
3. Browser requests geolocation permission
4. GPS location automatically sent every few seconds
5. Data stored in `live_bus_locations` table
6. Real-time subscriptions push updates to commuters
7. ETA calculated using distance + current speed

### ETA Calculation
- Uses Haversine formula for accurate distance calculation
- Factors in current bus speed from GPS
- Considers average speed if GPS speed unavailable
- Updates in real-time as bus moves

### QR Code System
1. Authority generates QR codes for each route
2. QR codes printed and placed at bus stops
3. Commuters scan with phone camera
4. App shows live buses and ETAs for that route
5. Works without app installation

## 🌐 Multilingual Support

Supported languages:
- 🇬🇧 English (en)
- 🇮🇳 Hindi (hi)
- 🇮🇳 Telugu (te)
- 🇮🇳 Tamil (ta)

Users can switch languages using the globe icon in the header. All interface elements, labels, and messages are translated.

## 🔒 Security Features

- **Row Level Security (RLS)** on all database tables
- **Role-based access control** for data operations
- **JWT authentication** via Supabase
- **Secure password hashing**
- **API keys** never exposed in frontend
- **HTTPS required** for geolocation and camera access

## 📊 Database Schema

### Tables
- `profiles` - User information with roles
- `routes` - Bus route definitions
- `stops` - Bus stop locations with landmarks
- `route_stops` - Route and stop relationships
- `buses` - Fleet information (type, capacity)
- `live_bus_locations` - Real-time GPS data
- `trips` - Active and completed trips
- `incidents` - Reported issues and emergencies

All relationships use foreign keys and cascade deletes appropriately.

## 🎨 Design Philosophy

- **Clean & Professional**: Modern UI with attention to detail
- **Mobile-First**: Optimized for mobile devices
- **Accessible**: High contrast, readable fonts, clear labels
- **Performance**: Fast loading, efficient rendering
- **Responsive**: Works on all screen sizes
- **Intuitive**: Easy to use without training

## 🚀 Deployment

### Vercel (Recommended)
1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy automatically

### Netlify
1. Push code to GitHub
2. Import project in Netlify
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Add environment variables

### Other Platforms
The app is a standard Vite React app and can be deployed to any static hosting service.

## 🐛 Troubleshooting

### GPS Not Working
- Ensure HTTPS is enabled (required for geolocation)
- Check browser location permissions
- Try on actual mobile device for better accuracy

### Real-time Updates Delayed
- Verify Supabase Realtime is enabled
- Check network connection
- Ensure RLS policies are correct

### QR Scanner Not Opening
- Grant camera permissions in browser
- Use HTTPS (required for camera access)
- Try a different browser

### Maps Not Loading
- Check internet connection
- Verify Leaflet CSS is imported
- Clear browser cache

## 📈 Performance Optimization

- GPS updates throttled to conserve bandwidth
- Map tiles cached by OpenStreetMap CDN
- Real-time subscriptions only for active views
- Lazy loading for heavy components
- Optimized bundle with Vite tree-shaking
- SVG icons for fast rendering

## 🤝 Contributing

This is a production-ready open-source project. Contributions are welcome!

## 📄 License

Open source project built with 100% free technologies.

## 🙏 Credits

Built with:
- React + TypeScript + Vite
- Supabase (Database + Auth + Realtime)
- Leaflet + OpenStreetMap
- Tailwind CSS
- Lucide Icons

---

**Made with ❤️ for Tier-2 cities to solve real commuter problems**

For detailed setup instructions, see [SETUP_GUIDE.md](./SETUP_GUIDE.md)
