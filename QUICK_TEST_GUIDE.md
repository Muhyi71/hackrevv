# 🎯 Quick Testing Reference

## 🚀 Start Application
```bash
npm run dev
# Opens at http://localhost:5174
```

## 🧪 5-Minute Feature Test

### ✅ 1. Bus Selection (30 seconds)
**Conductor Dashboard:**
- Select Route → See buses populate
- Expected: 2 buses for Route 23, 1 bus for Route 45A, etc.

### ✅ 2. Tourist Mode (1 minute)
**Commuter Dashboard:**
- Toggle "Tourist Mode" ON
- Expected: 20 colorful landmark markers appear
- Click Charminar 🏛️ → See details (timings, fees, rating)

### ✅ 3. Live Location (30 seconds)
**Allow location when prompted:**
- Expected: Blue pulsing dot at your position
- Updates every 5 seconds

### ✅ 4. SOS Feature (1 minute)
**Click red button (bottom-right):**
- Confirm emergency
- Expected: "SOS Sent! Help is on the way"

### ✅ 5. Demo Data (1 minute)
**Check map shows:**
- 5 buses (different colors)
- 15+ stops (blue squares)
- Route colors: Blue, Green, Amber, Red

### ✅ 6. Route Tracking (1 minute)
**Select Route 12:**
- See 4 stops in order
- Find EV bus (green marker)
- Click for occupancy level

---

## 📊 Expected Results

| Feature | Status | Visual Indicator |
|---------|--------|------------------|
| Bus Selection | ✅ Working | Dropdown populates when route selected |
| Tourist Landmarks | ✅ 20 markers | Colorful emoji icons (🏛️🛕🛍️🎢🍽️🌳) |
| Live Location | ✅ Tracking | Blue pulsing circle |
| SOS Button | ✅ Active | Red pulsing button (bottom-right) |
| Demo Data | ✅ Visible | 5 buses + 15+ stops on map |
| Route Tracking | ✅ Working | Numbered stops with ETAs |
| Toast Notifications | ✅ All actions | Slide-in messages (4 types) |
| Animations | ✅ 6 types | Smooth fade/scale/bounce/shimmer |

---

## 🎨 Visual Checklist

### Map Should Show:
- [ ] Gray/Green/Blue bus markers
- [ ] Blue square stop markers
- [ ] Purple monuments (Charminar, Golconda)
- [ ] Amber temples (Birla Mandir)
- [ ] Green shopping (Laad Bazaar, Inorbit)
- [ ] Pink entertainment (Ramoji Film City)
- [ ] Red restaurants (Paradise Biryani)
- [ ] Green parks (Hussain Sagar, KBR)
- [ ] Blue user location (you)

### UI Should Have:
- [ ] Gradient buttons (blue/green/amber/red)
- [ ] Smooth animations on load
- [ ] Toast notifications on actions
- [ ] Loading skeletons on fetch
- [ ] Pulsing SOS button
- [ ] Professional shadows and borders
- [ ] Icon-prefixed inputs
- [ ] Numbered stop badges

---

## 🔍 Quick Troubleshooting

| Issue | Solution |
|-------|----------|
| No buses in dropdown | Select a route first (now auto-loads) |
| No landmarks | Toggle "Tourist Mode" ON |
| No blue location dot | Allow location permissions |
| SOS button missing | Check bottom-right corner (red, pulsing) |
| Map empty | Run sample-data.sql in Supabase |

---

## 📱 Test on Mobile
1. Open on phone browser
2. Allow location
3. See live tracking work
4. Test touch interactions
5. Verify responsive layout

---

## ✨ Success! All Features Working When You See:
1. Buses load dynamically by route ✅
2. 20 tourist landmarks with details ✅
3. Your live location tracked ✅
4. SOS emergency system active ✅
5. All demo data visible ✅
6. Professional UI with animations ✅

**🎉 Everything is perfect and ready!**
