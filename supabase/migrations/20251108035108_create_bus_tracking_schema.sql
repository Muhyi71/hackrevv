/*
  # Real-Time Bus Tracking System Schema

  ## Overview
  Complete database schema for a real-time bus tracking system supporting three user roles:
  commuters, conductors, and transport authorities.

  ## New Tables

  ### 1. profiles
  - `id` (uuid, FK to auth.users) - User ID
  - `role` (text) - User role: 'commuter', 'conductor', 'authority'
  - `full_name` (text) - User's full name
  - `phone` (text) - Contact number
  - `language_preference` (text) - Preferred language code
  - `created_at` (timestamptz) - Account creation time

  ### 2. routes
  - `id` (uuid, PK) - Route identifier
  - `route_number` (text) - Display number (e.g., "23", "45A")
  - `route_name` (text) - Route name
  - `start_location` (text) - Starting point
  - `end_location` (text) - End point
  - `is_active` (boolean) - Route operational status
  - `color_code` (text) - Route color for map display
  - `created_at` (timestamptz)

  ### 3. stops
  - `id` (uuid, PK) - Stop identifier
  - `stop_name` (text) - Stop name
  - `latitude` (numeric) - GPS latitude
  - `longitude` (numeric) - GPS longitude
  - `landmarks` (text) - Nearby landmarks for tourist mode
  - `created_at` (timestamptz)

  ### 4. route_stops
  - `id` (uuid, PK) - Junction table identifier
  - `route_id` (uuid, FK) - Reference to routes
  - `stop_id` (uuid, FK) - Reference to stops
  - `stop_sequence` (integer) - Order of stop in route
  - `estimated_time_from_start` (integer) - Minutes from route start

  ### 5. buses
  - `id` (uuid, PK) - Bus identifier
  - `bus_number` (text) - Bus registration/display number
  - `route_id` (uuid, FK) - Assigned route
  - `conductor_id` (uuid, FK) - Assigned conductor
  - `bus_type` (text) - 'standard', 'ev', 'pass_holder', 'express'
  - `capacity` (integer) - Total seating capacity
  - `is_active` (boolean) - Bus operational status
  - `created_at` (timestamptz)

  ### 6. live_bus_locations
  - `id` (uuid, PK) - Location record identifier
  - `bus_id` (uuid, FK) - Reference to buses
  - `latitude` (numeric) - Current GPS latitude
  - `longitude` (numeric) - Current GPS longitude
  - `speed` (numeric) - Current speed in km/h
  - `heading` (numeric) - Direction in degrees
  - `occupancy_level` (text) - 'low', 'medium', 'high'
  - `updated_at` (timestamptz) - Last GPS update time

  ### 7. trips
  - `id` (uuid, PK) - Trip identifier
  - `bus_id` (uuid, FK) - Reference to buses
  - `route_id` (uuid, FK) - Reference to routes
  - `conductor_id` (uuid, FK) - Trip conductor
  - `started_at` (timestamptz) - Trip start time
  - `ended_at` (timestamptz) - Trip end time
  - `status` (text) - 'in_progress', 'completed', 'cancelled'

  ### 8. incidents
  - `id` (uuid, PK) - Incident identifier
  - `bus_id` (uuid, FK) - Affected bus
  - `conductor_id` (uuid, FK) - Reporter
  - `incident_type` (text) - 'breakdown', 'traffic', 'diversion', 'sos'
  - `description` (text) - Incident details
  - `latitude` (numeric) - Incident location latitude
  - `longitude` (numeric) - Incident location longitude
  - `status` (text) - 'open', 'resolved'
  - `created_at` (timestamptz)
  - `resolved_at` (timestamptz)

  ## Security
  - RLS enabled on all tables
  - Role-based policies for commuter, conductor, and authority access
  - Public read access for commuter-facing data (routes, stops, live locations)
  - Write access restricted to conductors and authorities based on role

  ## Notes
  - Uses PostGIS for geospatial queries (if available)
  - Optimized indexes for real-time queries
  - Timestamps use timestamptz for timezone awareness
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('commuter', 'conductor', 'authority')),
  full_name text NOT NULL,
  phone text,
  language_preference text DEFAULT 'en',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Create routes table
CREATE TABLE IF NOT EXISTS routes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  route_number text UNIQUE NOT NULL,
  route_name text NOT NULL,
  start_location text NOT NULL,
  end_location text NOT NULL,
  is_active boolean DEFAULT true,
  color_code text DEFAULT '#3B82F6',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE routes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active routes"
  ON routes FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authorities can manage routes"
  ON routes FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'authority'
    )
  );

-- Create stops table
CREATE TABLE IF NOT EXISTS stops (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  stop_name text NOT NULL,
  latitude numeric(10, 8) NOT NULL,
  longitude numeric(11, 8) NOT NULL,
  landmarks text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE stops ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view stops"
  ON stops FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authorities can manage stops"
  ON stops FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'authority'
    )
  );

-- Create route_stops junction table
CREATE TABLE IF NOT EXISTS route_stops (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  route_id uuid REFERENCES routes(id) ON DELETE CASCADE NOT NULL,
  stop_id uuid REFERENCES stops(id) ON DELETE CASCADE NOT NULL,
  stop_sequence integer NOT NULL,
  estimated_time_from_start integer DEFAULT 0,
  UNIQUE(route_id, stop_sequence)
);

ALTER TABLE route_stops ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view route stops"
  ON route_stops FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authorities can manage route stops"
  ON route_stops FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'authority'
    )
  );

-- Create buses table
CREATE TABLE IF NOT EXISTS buses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bus_number text UNIQUE NOT NULL,
  route_id uuid REFERENCES routes(id) ON DELETE SET NULL,
  conductor_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  bus_type text DEFAULT 'standard' CHECK (bus_type IN ('standard', 'ev', 'pass_holder', 'express')),
  capacity integer DEFAULT 50,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE buses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active buses"
  ON buses FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authorities can manage buses"
  ON buses FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'authority'
    )
  );

-- Create live_bus_locations table
CREATE TABLE IF NOT EXISTS live_bus_locations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bus_id uuid UNIQUE REFERENCES buses(id) ON DELETE CASCADE NOT NULL,
  latitude numeric(10, 8) NOT NULL,
  longitude numeric(11, 8) NOT NULL,
  speed numeric(5, 2) DEFAULT 0,
  heading numeric(5, 2),
  occupancy_level text DEFAULT 'low' CHECK (occupancy_level IN ('low', 'medium', 'high')),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE live_bus_locations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view live bus locations"
  ON live_bus_locations FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Conductors can update their bus location"
  ON live_bus_locations FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM buses
      JOIN profiles ON profiles.id = auth.uid()
      WHERE buses.id = live_bus_locations.bus_id
      AND buses.conductor_id = auth.uid()
      AND profiles.role = 'conductor'
    )
  );

CREATE POLICY "Conductors can insert their bus location"
  ON live_bus_locations FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM buses
      JOIN profiles ON profiles.id = auth.uid()
      WHERE buses.id = live_bus_locations.bus_id
      AND buses.conductor_id = auth.uid()
      AND profiles.role = 'conductor'
    )
  );

-- Create trips table
CREATE TABLE IF NOT EXISTS trips (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bus_id uuid REFERENCES buses(id) ON DELETE CASCADE NOT NULL,
  route_id uuid REFERENCES routes(id) ON DELETE CASCADE NOT NULL,
  conductor_id uuid REFERENCES profiles(id) ON DELETE SET NULL NOT NULL,
  started_at timestamptz DEFAULT now(),
  ended_at timestamptz,
  status text DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'cancelled'))
);

ALTER TABLE trips ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view trips"
  ON trips FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Conductors can manage their trips"
  ON trips FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND (profiles.role = 'conductor' AND auth.uid() = trips.conductor_id)
    )
  );

CREATE POLICY "Authorities can view all trips"
  ON trips FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'authority'
    )
  );

-- Create incidents table
CREATE TABLE IF NOT EXISTS incidents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bus_id uuid REFERENCES buses(id) ON DELETE SET NULL,
  conductor_id uuid REFERENCES profiles(id) ON DELETE SET NULL NOT NULL,
  incident_type text NOT NULL CHECK (incident_type IN ('breakdown', 'traffic', 'diversion', 'sos')),
  description text,
  latitude numeric(10, 8),
  longitude numeric(11, 8),
  status text DEFAULT 'open' CHECK (status IN ('open', 'resolved')),
  created_at timestamptz DEFAULT now(),
  resolved_at timestamptz
);

ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Conductors can create incidents"
  ON incidents FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'conductor'
      AND auth.uid() = incidents.conductor_id
    )
  );

CREATE POLICY "Anyone can view open incidents"
  ON incidents FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authorities can manage incidents"
  ON incidents FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'authority'
    )
  );

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_buses_route ON buses(route_id);
CREATE INDEX IF NOT EXISTS idx_buses_conductor ON buses(conductor_id);
CREATE INDEX IF NOT EXISTS idx_route_stops_route ON route_stops(route_id);
CREATE INDEX IF NOT EXISTS idx_route_stops_stop ON route_stops(stop_id);
CREATE INDEX IF NOT EXISTS idx_trips_bus ON trips(bus_id);
CREATE INDEX IF NOT EXISTS idx_trips_status ON trips(status);
CREATE INDEX IF NOT EXISTS idx_incidents_status ON incidents(status);
CREATE INDEX IF NOT EXISTS idx_live_locations_bus ON live_bus_locations(bus_id);
