# 🔍 Feature Visibility Troubleshooting

## ⚠️ Issue: Features Not Visible on Localhost

If you're not seeing the new features, follow these steps:

---

## 🔧 **Step 1: Force Refresh the Browser**

The browser may have cached the old version. Try:

### Option A: Hard Refresh
- **Windows/Linux**: `Ctrl + F5` or `Ctrl + Shift + R`
- **Mac**: `Cmd + Shift + R`

### Option B: Clear Cache
1. Open DevTools (`F12`)
2. Right-click the refresh button
3. Select "Empty Cache and Hard Reload"

### Option C: Incognito/Private Mode
- Open in incognito/private browsing mode
- This ensures no cache is used

---

## 🚀 **Step 2: Use the Correct Port**

The dev server is now running on a **new port**:

### ✅ **NEW URL**: http://localhost:5175

**Not the old ports:**
- ~~http://localhost:5173~~ (old)
- ~~http://localhost:5174~~ (old)

### To Check:
Look at your terminal output for:
```
  ➜  Local:   http://localhost:5175/
```

---

## 🧪 **Step 3: Verify Features Are Loading**

Open **http://localhost:5175** and check:

### A. Check Browser Console (F12)
Look for errors in the Console tab. Common issues:
- Import errors → File not found
- Supabase errors → Check .env file
- TypeScript errors → Check compilation

### B. Check Network Tab
- Go to Network tab
- Refresh page
- Look for failed requests (red)
- Verify `index.js` is loading the new code

---

## ✅ **Step 4: Verify Each Feature**

### 1. **SOS Button** 🚨
**Where to look**: Bottom-right corner of any dashboard
**What to see**: Red pulsing circular button
**If missing**:
- Check browser console for import errors
- Verify file exists: `src/components/SOS/SOSButton.tsx`
- Check that it's imported in dashboards

### 2. **Tourist Landmarks** 🏛️
**Where to look**: Commuter Dashboard → Toggle "Tourist Mode" ON
**What to see**: 20 colorful emoji markers on map
**If missing**:
- Verify tourist mode is toggled ON (amber toggle switch)
- Check file exists: `src/data/touristLandmarks.ts`
- Check BusMap component has `showTouristMode` prop

### 3. **Live Location** 📍
**Where to look**: Commuter Dashboard → Blue pulsing marker
**What to see**: Blue circle at your location
**If missing**:
- Click "Allow" when prompted for location
- Check browser has location permissions
- Open in HTTPS or localhost (required for geolocation)

### 4. **Bus Selection** 🚌
**Where to look**: Conductor Dashboard → Select a route
**What to see**: Buses populate in dropdown
**If missing**:
- Select a route first (e.g., Route 23)
- Check sample-data.sql was loaded in Supabase
- Verify route_id matches in database

### 5. **Demo Data** 📊
**Where to look**: Map on any dashboard
**What to see**: 5 bus markers, 15+ stop markers
**If missing**:
- Load `sample-data.sql` in Supabase SQL Editor
- Check Supabase connection (verify .env file)
- Check browser console for Supabase errors

---

## 🔍 **Step 5: Debug Mode**

### Check if files exist:
```powershell
# Run in PowerShell
cd "c:\Users\Abdul Muhyi\Downloads\hackrevv\project"
dir src\data\touristLandmarks.ts
dir src\components\SOS\SOSButton.tsx
dir supabase\migrations\20251109000000_create_sos_alerts.sql
```

### Check imports in browser:
1. Open DevTools (`F12`)
2. Go to Sources tab
3. Find `index.js` or similar bundle
4. Search for "touristLandmarks" or "SOSButton"
5. If found → Code is bundled ✅
6. If not found → Import issue ❌

---

## 🛠️ **Step 6: Rebuild from Scratch**

If nothing works, try a clean rebuild:

```powershell
cd "c:\Users\Abdul Muhyi\Downloads\hackrevv\project"

# Stop all dev servers (Ctrl+C)

# Clear Vite cache
Remove-Item -Recurse -Force node_modules\.vite -ErrorAction SilentlyContinue

# Reinstall dependencies
npm install

# Run with force flag
npm run dev -- --force
```

Then open: **http://localhost:5175** (check the port in terminal)

---

## 📋 **Step 7: Checklist**

Before reporting an issue, verify:

- [ ] Using correct URL: http://localhost:5175
- [ ] Browser cache cleared (Ctrl + F5)
- [ ] No errors in browser console (F12)
- [ ] Supabase .env configured correctly
- [ ] sample-data.sql loaded in Supabase
- [ ] Files exist in src/data/ and src/components/SOS/
- [ ] Dev server shows no errors in terminal

---

## 🎯 **Expected Behavior**

When everything works, you should see:

### On Page Load:
1. ✅ Professional gradient UI
2. ✅ Smooth fade-in animations
3. ✅ No console errors

### Conductor Dashboard:
1. ✅ Route dropdown populated
2. ✅ Bus dropdown (empty until route selected)
3. ✅ Select Route 23 → 2 buses appear
4. ✅ Red SOS button (bottom-right)

### Commuter Dashboard:
1. ✅ Tourist mode toggle switch
2. ✅ Toggle ON → 20 landmark markers appear
3. ✅ Blue location marker (after allowing permissions)
4. ✅ Red SOS button (bottom-right)

### Map:
1. ✅ Bus markers (gray/green/blue)
2. ✅ Stop markers (blue squares)
3. ✅ Tourist markers when enabled (purple/amber/green/pink)
4. ✅ User location marker (blue pulsing)

---

## 🆘 **Common Issues & Solutions**

### Issue: "SOS button not visible"
**Solution**:
- Check bottom-right corner (it's floating)
- Scroll down if page is scrolled
- Check z-index isn't being overridden
- Verify `<SOSButton />` is in the component JSX

### Issue: "Tourist landmarks not showing"
**Solution**:
- Toggle "Tourist Mode" ON (it's OFF by default)
- Check `showTouristMode={touristMode}` prop passed to BusMap
- Verify `touristLandmarks.ts` imports successfully

### Issue: "Blue location dot not appearing"
**Solution**:
- Allow location permissions in browser
- Check HTTPS or localhost (geolocation requirement)
- Look for permission prompt in address bar
- Check browser console for geolocation errors

### Issue: "Buses don't load in dropdown"
**Solution**:
- Select a route first (dropdown empty until route chosen)
- Check `sample-data.sql` loaded in Supabase
- Verify Supabase connection (.env file)
- Check browser console for API errors

### Issue: "Map is empty"
**Solution**:
- Run `sample-data.sql` in Supabase SQL Editor
- Check Supabase URL and key in .env
- Verify database tables exist
- Check browser console for Supabase errors

---

## 📞 **Still Not Working?**

### Take These Screenshots:
1. Browser showing the page
2. Browser console (F12 → Console tab)
3. Browser network tab (F12 → Network tab, filter: JS)
4. Terminal showing dev server output

### Check These Logs:
1. Browser console errors
2. Terminal errors
3. Supabase dashboard (check if tables exist)

### Verify These Files:
```
src/data/touristLandmarks.ts ✅
src/components/SOS/SOSButton.tsx ✅
src/components/Map/BusMap.tsx (modified) ✅
src/components/Commuter/CommuterDashboard.tsx (modified) ✅
src/components/Conductor/ConductorDashboard.tsx (modified) ✅
```

---

## ✅ **Quick Fix Command**

Run this to ensure everything is fresh:

```powershell
cd "c:\Users\Abdul Muhyi\Downloads\hackrevv\project"
npm run dev -- --force
```

Then open: **http://localhost:5175** with hard refresh (Ctrl + F5)

---

## 🎉 **Success Indicators**

You'll know it's working when you see:
1. 🚨 Red pulsing SOS button (bottom-right)
2. 🏛️ Purple/amber/green landmark markers (when tourist mode ON)
3. 📍 Blue pulsing location dot (after allowing permissions)
4. 🚌 Buses in dropdown (after selecting route)
5. 🗺️ Multiple markers on map (buses, stops, landmarks)

**If you see all of these → SUCCESS! All features are working! 🎊**
