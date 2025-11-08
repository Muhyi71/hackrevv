# Quick Start Guide - Next Stop 🚀

Get your bus tracking system running in 5 minutes!

## Step 1: Environment Setup (2 minutes)

1. **Get Supabase Credentials**
   - Go to [supabase.com](https://supabase.com) and create a free account
   - Create a new project
   - Go to Settings > API
   - Copy your Project URL and Anon Key

2. **Create .env file**
   ```bash
   # In project root directory
   cp .env.example .env
   ```

3. **Add your credentials to .env**
   ```env
   VITE_SUPABASE_URL=https://yourproject.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```

## Step 2: Install & Run (1 minute)

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The app will open at `http://localhost:5173`

## Step 3: Create Test Accounts (2 minutes)

### Create 3 accounts with different roles:

1. **Authority Account** (for managing the system)
   - Click "Sign Up"
   - Name: Admin User
   - Email: admin@example.com
   - Password: test123456
   - Role: Authority
   - Click Sign Up

2. **Conductor Account** (for bus drivers)
   - Logout and sign up again
   - Name: Bus Driver
   - Email: driver@example.com
   - Password: test123456
   - Role: Conductor
   - Click Sign Up

3. **Commuter Account** (for passengers)
   - Logout and sign up again
   - Name: Passenger
   - Email: user@example.com
   - Password: test123456
   - Role: Commuter
   - Click Sign Up

## Step 4: Add Sample Data (Authority)

Login as admin@example.com:

### Add a Route
1. Go to "Routes" tab
2. Click "Add Route"
3. Fill in:
   - Route Number: 23
   - Route Name: City Center - Airport
   - Start Location: City Center
   - End Location: Airport
   - Color: (pick any color)
4. Click "Create"

### Add a Bus
1. Go to your Supabase Dashboard > SQL Editor
2. Run this query (replace the route_id with your actual route ID):

```sql
-- Get your route ID first
SELECT id, route_number FROM routes;

-- Insert a bus (replace 'your-route-id' with actual ID)
INSERT INTO buses (bus_number, route_id, bus_type, capacity, is_active)
VALUES ('TS-09-BUS-1234', 'your-route-id', 'standard', 50, true);
```

## Step 5: Test GPS Tracking (Conductor)

Login as driver@example.com:

1. Select Route: 23 - City Center - Airport
2. Select Bus: TS-09-BUS-1234
3. Click "Start Trip"
4. Allow location access when browser asks
5. You'll see "GPS Status: Active" and your location
6. Keep this tab open

## Step 6: Track the Bus (Commuter)

Open a new browser tab/window and login as user@example.com:

1. Select Route: 23 - City Center - Airport
2. You'll see the bus on the map!
3. The bus icon shows the conductor's real location
4. Watch it update in real-time

## 🎉 Success!

You now have a working real-time bus tracking system!

## Next Steps

### Add More Data

Use the `sample-data.sql` file to add:
- Multiple routes
- Bus stops with GPS coordinates
- More buses
- Complete route mappings

### Test Other Features

**Conductor Features:**
- Update occupancy levels (Low/Medium/High)
- Report incidents (Breakdown, Traffic, etc.)
- Use SOS emergency button

**Commuter Features:**
- Enable Tourist Mode to see landmarks
- Switch languages (English, Hindi, Telugu, Tamil)
- Watch ETA calculations update

**Authority Features:**
- Monitor all buses on dashboard
- View statistics
- Manage incidents
- Generate QR codes for routes

## Tips & Tricks

### For Best GPS Accuracy
- Use on actual mobile device (not desktop)
- Allow location permissions
- Ensure GPS is enabled
- Test outdoors for better signal

### For Testing Without Moving
- GPS will still track your location
- Speed will show as 0 km/h
- You can open multiple conductor sessions to simulate multiple buses

### Troubleshooting

**GPS not working?**
- Check browser location permissions
- Make sure you're on HTTPS (localhost is fine)
- Try refreshing the page

**Real-time updates not showing?**
- Check Supabase Realtime is enabled
- Verify both users are logged in
- Check browser console for errors

**Can't see the bus?**
- Make sure conductor started a trip
- Check both users selected same route
- Verify GPS tracking is active

## Sample Test Scenario

1. **Authority**: Create routes and buses in the system
2. **Conductor**: Start trip on Route 23
3. **Commuter**: Open map and watch bus move
4. **Conductor**: Update occupancy to "High"
5. **Commuter**: See the occupancy alert
6. **Conductor**: Report a traffic incident
7. **Authority**: See incident on dashboard and resolve it

## Demo Video Flow

Want to make a demo video? Follow this flow:

1. Show login page with language switcher
2. Sign up as commuter
3. Show empty map (no buses yet)
4. Switch to conductor login
5. Start a trip
6. Show GPS tracking working
7. Switch back to commuter view
8. Show bus appearing on map with ETA
9. Update occupancy level as conductor
10. Show alert on commuter side
11. Switch to authority dashboard
12. Show fleet monitoring and statistics
13. Generate QR code for a route

## Need Help?

- Check `SETUP_GUIDE.md` for detailed documentation
- Review `sample-data.sql` for data examples
- Open browser console to see errors
- Check Supabase dashboard for database issues

---

**That's it! You're ready to track buses in real-time! 🚌**
