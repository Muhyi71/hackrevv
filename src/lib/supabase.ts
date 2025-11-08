import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type UserRole = 'commuter' | 'conductor' | 'authority';

export interface Profile {
  id: string;
  role: UserRole;
  full_name: string;
  phone?: string;
  language_preference: string;
  created_at: string;
}

export interface Route {
  id: string;
  route_number: string;
  route_name: string;
  start_location: string;
  end_location: string;
  is_active: boolean;
  color_code: string;
  created_at: string;
}

export interface Stop {
  id: string;
  stop_name: string;
  latitude: number;
  longitude: number;
  landmarks?: string;
  created_at: string;
}

export interface RouteStop {
  id: string;
  route_id: string;
  stop_id: string;
  stop_sequence: number;
  estimated_time_from_start: number;
  stops?: Stop;
}

export interface Bus {
  id: string;
  bus_number: string;
  route_id?: string;
  conductor_id?: string;
  bus_type: 'standard' | 'ev' | 'pass_holder' | 'express';
  capacity: number;
  is_active: boolean;
  created_at: string;
  routes?: Route;
}

export interface LiveBusLocation {
  id: string;
  bus_id: string;
  latitude: number;
  longitude: number;
  speed: number;
  heading?: number;
  occupancy_level: 'low' | 'medium' | 'high';
  updated_at: string;
  buses?: Bus;
}

export interface Trip {
  id: string;
  bus_id: string;
  route_id: string;
  conductor_id: string;
  started_at: string;
  ended_at?: string;
  status: 'in_progress' | 'completed' | 'cancelled';
}

export interface Incident {
  id: string;
  bus_id?: string;
  conductor_id: string;
  incident_type: 'breakdown' | 'traffic' | 'diversion' | 'sos';
  description?: string;
  latitude?: number;
  longitude?: number;
  status: 'open' | 'resolved';
  created_at: string;
  resolved_at?: string;
  buses?: Bus;
}
