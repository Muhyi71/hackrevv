-- Sample Data for Next Stop Bus Tracking System
-- Run this SQL in your Supabase SQL Editor to populate the database with test data

-- Note: You'll need to create user accounts first through the app signup
-- Then use those user IDs in the conductor_id fields below

-- ===================================
-- SAMPLE ROUTES
-- ===================================

INSERT INTO routes (route_number, route_name, start_location, end_location, color_code, is_active)
VALUES
  ('23', 'City Center - Airport', 'City Center Bus Stand', 'Shamshabad Airport', '#3B82F6', true),
  ('45A', 'Railway Station - IT Park', 'Main Railway Station', 'Hi-Tech City', '#10B981', true),
  ('12', 'Old City - New City', 'Charminar', 'Cyber Towers', '#F59E0B', true),
  ('67', 'Mall Road - University', 'Central Mall', 'University Campus', '#EF4444', true);

-- ===================================
-- SAMPLE STOPS
-- ===================================

-- Route 23 stops (City Center - Airport)
INSERT INTO stops (stop_name, latitude, longitude, landmarks)
VALUES
  ('City Center Bus Stand', 17.3850, 78.4867, 'Near Central Mall, Opposite Metro Station'),
  ('Mehdipatnam', 17.3930, 78.4320, 'Adjacent to Pillar No. 150'),
  ('Rajiv Gandhi Statue', 17.4015, 78.4204, 'Near RGI Airport Metro Station'),
  ('Aramghar Crossroads', 17.3456, 78.4432, 'Outer Ring Road Junction'),
  ('Airport Terminal', 17.2403, 78.4294, 'Shamshabad International Airport, T1 & T2');

-- Route 45A stops (Railway Station - IT Park)
INSERT INTO stops (stop_name, latitude, longitude, landmarks)
VALUES
  ('Main Railway Station', 17.4435, 78.4760, 'Nampally Railway Station Main Entrance'),
  ('Lakdi-ka-pul', 17.4165, 78.4649, 'Near Hyderabad Metro'),
  ('Punjagutta', 17.4280, 78.4507, 'Opposite Erramanzil Colony'),
  ('Ameerpet Metro', 17.4357, 78.4482, 'Below Metro Station'),
  ('JNTU', 17.4933, 78.3914, 'Kukatpally Housing Board Colony'),
  ('Hi-Tech City', 17.4435, 78.3772, 'Cyber Gateway, Mindspace IT Park');

-- Route 12 stops (Old City - New City)
INSERT INTO stops (stop_name, latitude, longitude, landmarks)
VALUES
  ('Charminar', 17.3616, 78.4747, 'Historic Charminar Monument'),
  ('High Court', 17.4144, 78.4688, 'Telangana High Court Complex'),
  ('Necklace Road', 17.4240, 78.4687, 'Hussain Sagar Lake Side'),
  ('Cyber Towers', 17.4435, 78.3772, 'Hi-Tech City Metro Station');

-- Route 67 stops (Mall Road - University)
INSERT INTO stops (stop_name, latitude, longitude, landmarks)
VALUES
  ('Central Mall', 17.4300, 78.4100, 'Shopping Complex'),
  ('Gandhi Hospital', 17.4450, 78.4200, 'Government Hospital'),
  ('Tarnaka', 17.4315, 78.5451, 'Tarnaka Junction'),
  ('University Campus', 17.4102, 78.5410, 'Osmania University Main Gate');

-- ===================================
-- ROUTE-STOP MAPPINGS
-- ===================================

-- You'll need to replace these UUIDs with actual IDs from your database
-- Run these SELECT statements first to get the IDs:
-- SELECT id, route_number FROM routes;
-- SELECT id, stop_name FROM stops;

-- Example for Route 23 (replace 'route-23-uuid' with actual route ID):
-- INSERT INTO route_stops (route_id, stop_id, stop_sequence, estimated_time_from_start)
-- SELECT
--   (SELECT id FROM routes WHERE route_number = '23'),
--   (SELECT id FROM stops WHERE stop_name = 'City Center Bus Stand'),
--   1, 0;

-- INSERT INTO route_stops (route_id, stop_id, stop_sequence, estimated_time_from_start)
-- SELECT
--   (SELECT id FROM routes WHERE route_number = '23'),
--   (SELECT id FROM stops WHERE stop_name = 'Mehdipatnam'),
--   2, 10;

-- Continue for all stops...

-- ===================================
-- SAMPLE BUSES
-- ===================================

-- Note: Replace conductor_id with actual user IDs from profiles table where role = 'conductor'
-- Run: SELECT id, full_name FROM profiles WHERE role = 'conductor';

-- Standard buses
INSERT INTO buses (bus_number, route_id, bus_type, capacity, is_active)
SELECT
  'TS-09-BUS-1234',
  (SELECT id FROM routes WHERE route_number = '23'),
  'standard',
  50,
  true;

INSERT INTO buses (bus_number, route_id, bus_type, capacity, is_active)
SELECT
  'TS-09-BUS-5678',
  (SELECT id FROM routes WHERE route_number = '45A'),
  'standard',
  55,
  true;

-- Electric bus
INSERT INTO buses (bus_number, route_id, bus_type, capacity, is_active)
SELECT
  'TS-09-EV-0001',
  (SELECT id FROM routes WHERE route_number = '12'),
  'ev',
  40,
  true;

-- Pass holder bus
INSERT INTO buses (bus_number, route_id, bus_type, capacity, is_active)
SELECT
  'TS-09-PH-0123',
  (SELECT id FROM routes WHERE route_number = '67'),
  'pass_holder',
  45,
  true;

-- Express bus
INSERT INTO buses (bus_number, route_id, bus_type, capacity, is_active)
SELECT
  'TS-09-EXP-9999',
  (SELECT id FROM routes WHERE route_number = '23'),
  'express',
  60,
  true;

-- ===================================
-- LINKING ROUTES AND STOPS
-- ===================================

-- Route 23 stops sequence
INSERT INTO route_stops (route_id, stop_id, stop_sequence, estimated_time_from_start)
SELECT
  (SELECT id FROM routes WHERE route_number = '23'),
  stops.id,
  sequence.seq,
  sequence.time
FROM (
  VALUES
    ('City Center Bus Stand', 1, 0),
    ('Mehdipatnam', 2, 10),
    ('Rajiv Gandhi Statue', 3, 20),
    ('Aramghar Crossroads', 4, 35),
    ('Airport Terminal', 5, 55)
) AS sequence(stop_name, seq, time)
JOIN stops ON stops.stop_name = sequence.stop_name;

-- Route 45A stops sequence
INSERT INTO route_stops (route_id, stop_id, stop_sequence, estimated_time_from_start)
SELECT
  (SELECT id FROM routes WHERE route_number = '45A'),
  stops.id,
  sequence.seq,
  sequence.time
FROM (
  VALUES
    ('Main Railway Station', 1, 0),
    ('Lakdi-ka-pul', 2, 8),
    ('Punjagutta', 3, 15),
    ('Ameerpet Metro', 4, 22),
    ('JNTU', 5, 35),
    ('Hi-Tech City', 6, 45)
) AS sequence(stop_name, seq, time)
JOIN stops ON stops.stop_name = sequence.stop_name;

-- Route 12 stops sequence
INSERT INTO route_stops (route_id, stop_id, stop_sequence, estimated_time_from_start)
SELECT
  (SELECT id FROM routes WHERE route_number = '12'),
  stops.id,
  sequence.seq,
  sequence.time
FROM (
  VALUES
    ('Charminar', 1, 0),
    ('High Court', 2, 12),
    ('Necklace Road', 3, 20),
    ('Cyber Towers', 4, 35)
) AS sequence(stop_name, seq, time)
JOIN stops ON stops.stop_name = sequence.stop_name;

-- Route 67 stops sequence
INSERT INTO route_stops (route_id, stop_id, stop_sequence, estimated_time_from_start)
SELECT
  (SELECT id FROM routes WHERE route_number = '67'),
  stops.id,
  sequence.seq,
  sequence.time
FROM (
  VALUES
    ('Central Mall', 1, 0),
    ('Gandhi Hospital', 2, 8),
    ('Tarnaka', 3, 20),
    ('University Campus', 4, 30)
) AS sequence(stop_name, seq, time)
JOIN stops ON stops.stop_name = sequence.stop_name;

-- ===================================
-- VERIFICATION QUERIES
-- ===================================

-- Check routes
SELECT * FROM routes ORDER BY route_number;

-- Check stops
SELECT * FROM stops ORDER BY stop_name;

-- Check route-stop mappings
SELECT
  r.route_number,
  rs.stop_sequence,
  s.stop_name,
  rs.estimated_time_from_start
FROM route_stops rs
JOIN routes r ON r.id = rs.route_id
JOIN stops s ON s.id = rs.stop_id
ORDER BY r.route_number, rs.stop_sequence;

-- Check buses
SELECT
  b.bus_number,
  b.bus_type,
  r.route_number,
  r.route_name,
  b.capacity,
  b.is_active
FROM buses b
LEFT JOIN routes r ON r.id = b.route_id
ORDER BY b.bus_number;

-- ===================================
-- NOTES
-- ===================================

-- 1. Create user accounts (commuter, conductor, authority) through the app signup
-- 2. Conductors need to be assigned to buses (update conductor_id in buses table)
-- 3. To simulate live tracking, conductors should log in and start trips
-- 4. The GPS location will be automatically tracked when conductors start a trip
-- 5. Generate QR codes from the Authority dashboard for each route
-- 6. Test the system by:
--    - Logging in as conductor, starting a trip
--    - Logging in as commuter, viewing live buses
--    - Logging in as authority, monitoring fleet

-- Happy Testing! 🚌
