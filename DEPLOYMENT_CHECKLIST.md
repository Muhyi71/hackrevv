# Deployment Checklist ✅

## Pre-Deployment Checklist

### 1. Supabase Setup
- [ ] Supabase account created
- [ ] New project created in Supabase
- [ ] Database migration executed successfully
- [ ] Row Level Security (RLS) policies active on all tables
- [ ] Realtime feature enabled in Supabase project settings
- [ ] API keys noted down (URL and Anon Key)

### 2. Environment Configuration
- [ ] `.env` file created in project root
- [ ] `VITE_SUPABASE_URL` set correctly
- [ ] `VITE_SUPABASE_ANON_KEY` set correctly
- [ ] Environment variables tested locally

### 3. Local Testing
- [ ] `npm install` completed without errors
- [ ] `npm run dev` runs successfully
- [ ] Can create commuter account
- [ ] Can create conductor account
- [ ] Can create authority account
- [ ] Login/logout works correctly
- [ ] Maps display correctly (OpenStreetMap tiles loading)
- [ ] GPS tracking works (on mobile or browser with location)
- [ ] Real-time updates working between different accounts

### 4. Build Process
- [ ] `npm run typecheck` passes with no errors
- [ ] `npm run build` completes successfully
- [ ] `dist/` folder generated with all assets
- [ ] Build output shows reasonable bundle sizes

## Deployment Options

### Option 1: Vercel (Recommended)

#### Steps:
1. [ ] Push code to GitHub repository
2. [ ] Go to [vercel.com](https://vercel.com) and sign in
3. [ ] Click "New Project"
4. [ ] Import your GitHub repository
5. [ ] Configure project:
   - Framework Preset: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`
6. [ ] Add environment variables:
   - `VITE_SUPABASE_URL`: Your Supabase URL
   - `VITE_SUPABASE_ANON_KEY`: Your Supabase Anon Key
7. [ ] Click "Deploy"
8. [ ] Wait for deployment to complete
9. [ ] Test the live URL

#### Post-Deployment:
- [ ] Visit deployed URL
- [ ] Test signup/login
- [ ] Test all three user roles
- [ ] Verify GPS tracking works (HTTPS required)
- [ ] Check QR scanner works (camera permissions)
- [ ] Test on mobile device

### Option 2: Netlify

#### Steps:
1. [ ] Push code to GitHub repository
2. [ ] Go to [netlify.com](https://netlify.com) and sign in
3. [ ] Click "Add new site" → "Import an existing project"
4. [ ] Connect to GitHub and select repository
5. [ ] Configure build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
6. [ ] Add environment variables in Netlify:
   - `VITE_SUPABASE_URL`: Your Supabase URL
   - `VITE_SUPABASE_ANON_KEY`: Your Supabase Anon Key
7. [ ] Click "Deploy site"
8. [ ] Wait for deployment to complete
9. [ ] Test the live URL

#### Post-Deployment:
- [ ] Visit deployed URL
- [ ] Test all features (same as Vercel checklist)

### Option 3: Other Static Hosting

Compatible with:
- AWS S3 + CloudFront
- Google Cloud Storage
- Azure Static Web Apps
- GitHub Pages (with some configuration)
- Any CDN or static host

#### General Steps:
1. [ ] Run `npm run build`
2. [ ] Upload contents of `dist/` folder to hosting
3. [ ] Configure environment variables (method varies by host)
4. [ ] Ensure HTTPS is enabled
5. [ ] Test deployment

## Post-Deployment Configuration

### 1. Create Sample Data
- [ ] Login as Authority user
- [ ] Create at least 2-3 routes
- [ ] Add stops with GPS coordinates
- [ ] Link stops to routes
- [ ] Create buses and assign to routes
- [ ] (Optional) Run `sample-data.sql` in Supabase SQL editor

### 2. QR Code Generation
- [ ] Login as Authority
- [ ] Go to QR Code tab
- [ ] Generate QR codes for each route
- [ ] Download and print QR codes
- [ ] Place QR codes at bus stops (laminated recommended)

### 3. User Account Creation
- [ ] Create test commuter account
- [ ] Create test conductor accounts (one per bus driver)
- [ ] Create additional authority accounts if needed
- [ ] Share login credentials with respective users

### 4. Conductor Setup
- [ ] Assign conductors to specific buses (update `conductor_id` in buses table)
- [ ] Train conductors on app usage:
  - How to start/end trips
  - How to update occupancy
  - How to report incidents
  - When to use SOS
- [ ] Test GPS tracking with actual conductors

## Testing Checklist

### Commuter Features
- [ ] Can view list of routes
- [ ] Can select a route
- [ ] Map displays correctly
- [ ] Live buses appear on map
- [ ] Bus markers show correct type (color coding)
- [ ] Can click bus for details
- [ ] ETA calculations display
- [ ] Occupancy levels show correctly
- [ ] Tourist mode toggles landmarks
- [ ] Language switcher works (EN/HI/TE/TA)
- [ ] QR scanner opens and functions
- [ ] Responsive on mobile devices

### Conductor Features
- [ ] Can login successfully
- [ ] Can select route and bus
- [ ] Can start a trip
- [ ] GPS tracking activates automatically
- [ ] Location updates appear on commuter view
- [ ] GPS status shows "Active"
- [ ] Speed displays correctly
- [ ] Can update occupancy (Low/Medium/High)
- [ ] Can report breakdown
- [ ] Can report traffic jam
- [ ] Can report diversion
- [ ] Can trigger SOS alert
- [ ] Can end trip
- [ ] Interface works on mobile

### Authority Features
- [ ] Can login successfully
- [ ] Dashboard shows statistics
- [ ] Can see all live buses on map
- [ ] Real-time updates work
- [ ] Can create new route
- [ ] Can edit existing route
- [ ] Can delete route
- [ ] Can toggle route active/inactive
- [ ] Can view incidents
- [ ] Can resolve incidents
- [ ] Can generate QR codes
- [ ] Can download QR codes
- [ ] Analytics display correctly

### Real-time Testing
- [ ] Start trip as conductor
- [ ] Verify bus appears on commuter map within 3 seconds
- [ ] Move location (or wait for GPS to update)
- [ ] Verify bus moves on commuter map
- [ ] Change occupancy as conductor
- [ ] Verify occupancy updates on commuter view
- [ ] Report incident as conductor
- [ ] Verify incident appears on authority dashboard

### Cross-device Testing
- [ ] Test on desktop browser
- [ ] Test on mobile browser (iOS Safari)
- [ ] Test on mobile browser (Android Chrome)
- [ ] Test on tablet
- [ ] Verify responsive design on all devices
- [ ] Verify GPS works on mobile devices

## Performance Checklist

- [ ] Page load time < 3 seconds
- [ ] Map loads within 2 seconds
- [ ] Real-time updates < 3 seconds delay
- [ ] GPS updates smooth (no lag)
- [ ] UI is responsive (no stuttering)
- [ ] Works on 3G/4G connections
- [ ] No console errors in browser

## Security Checklist

- [ ] HTTPS enabled (required for GPS and camera)
- [ ] Environment variables not exposed in frontend
- [ ] RLS policies working (users can only see allowed data)
- [ ] Conductor can only update own bus location
- [ ] Authority can manage all resources
- [ ] Commuter has read-only access
- [ ] Password requirements enforced (min 6 chars)
- [ ] JWT tokens secure

## Browser Compatibility

Tested on:
- [ ] Chrome/Edge 90+
- [ ] Firefox 88+
- [ ] Safari 14+
- [ ] Mobile Safari (iOS 14+)
- [ ] Mobile Chrome (Android 8+)

## Documentation Checklist

- [ ] README.md updated with deployment URL
- [ ] SETUP_GUIDE.md reviewed and accurate
- [ ] QUICK_START.md tested step-by-step
- [ ] Sample credentials provided for testing
- [ ] Known issues documented (if any)

## Monitoring & Maintenance

### Setup Monitoring
- [ ] Monitor Supabase usage (free tier limits)
- [ ] Check for error logs regularly
- [ ] Monitor real-time connection count
- [ ] Track API usage

### Regular Maintenance
- [ ] Update npm packages monthly
- [ ] Check for Supabase updates
- [ ] Review and resolve incidents
- [ ] Clean up old trip data (optional)
- [ ] Update QR codes if routes change

## Launch Checklist

### Soft Launch
- [ ] Deploy to production
- [ ] Share with limited users (beta testers)
- [ ] Collect feedback
- [ ] Fix critical bugs
- [ ] Monitor performance

### Public Launch
- [ ] All features tested and working
- [ ] User documentation ready
- [ ] Support channels established
- [ ] Training completed for conductors and authorities
- [ ] QR codes deployed at stops
- [ ] Announce to public
- [ ] Monitor closely for first week

## Success Metrics

Track these metrics post-launch:
- [ ] Number of active users (by role)
- [ ] Number of daily trips
- [ ] Average ETA accuracy
- [ ] Number of incidents reported
- [ ] User satisfaction (via feedback)
- [ ] System uptime percentage

## Support & Troubleshooting

### Common Issues

**Issue: GPS not working**
- Solution: Ensure HTTPS, check browser permissions, test on mobile device

**Issue: Real-time updates not showing**
- Solution: Check Supabase Realtime enabled, verify network connection

**Issue: QR scanner not opening**
- Solution: Grant camera permissions, use HTTPS, try different browser

**Issue: Maps not loading**
- Solution: Check internet connection, verify Leaflet CSS imported, clear cache

### Getting Help
- Review documentation files
- Check browser console for errors
- Verify Supabase dashboard for database issues
- Test on different browser/device

---

## Final Pre-Launch Checklist

Before going live:
- [ ] All above checklists completed
- [ ] Test accounts created for demo
- [ ] Sample data populated
- [ ] QR codes generated and ready
- [ ] User training completed
- [ ] Support plan in place
- [ ] Backup plan ready
- [ ] Go/No-Go decision made

---

**Once all items are checked, you're ready to launch! 🚀**

Good luck with your deployment!
