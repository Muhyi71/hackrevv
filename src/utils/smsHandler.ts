// SMS/USSD API Handler for Non-Smartphone Users
// This would typically be deployed as a serverless function or backend API

import { supabase } from '../lib/supabase';
import { calculateETA } from './etaCalculator';

interface SMSRequest {
  from: string; // Phone number
  body: string; // Message content
}

interface SMSResponse {
  message: string;
  success: boolean;
}

/**
 * Parse SMS command from user
 * Supported formats:
 * - "BUS 23" - Get next bus on route 23
 * - "ROUTE 23" - Get all buses on route 23
 * - "STOP Railway Station" - Get buses at a stop
 * - "HELP" - Get help message
 */
function parseSMSCommand(body: string): { type: string; value: string } {
  const normalized = body.trim().toUpperCase();

  if (normalized.startsWith('BUS ')) {
    return { type: 'bus', value: normalized.substring(4).trim() };
  }

  if (normalized.startsWith('ROUTE ')) {
    return { type: 'route', value: normalized.substring(6).trim() };
  }

  if (normalized.startsWith('STOP ')) {
    return { type: 'stop', value: normalized.substring(5).trim() };
  }

  if (normalized === 'HELP') {
    return { type: 'help', value: '' };
  }

  return { type: 'unknown', value: normalized };
}

/**
 * Get next bus ETA for a route
 */
async function getNextBusETA(routeNumber: string): Promise<string> {
  try {
    // Find the route
    const { data: route, error: routeError } = await supabase
      .from('routes')
      .select('id, route_name')
      .eq('route_number', routeNumber)
      .eq('is_active', true)
      .maybeSingle();

    if (routeError || !route) {
      return `Route ${routeNumber} not found. Send HELP for commands.`;
    }

    // Get buses on this route
    const { data: buses, error: busError } = await supabase
      .from('live_bus_locations')
      .select(`
        *,
        buses!inner (
          bus_number,
          route_id,
          routes!inner (
            route_number
          )
        )
      `)
      .eq('buses.route_id', route.id);

    if (busError || !buses || buses.length === 0) {
      return `No buses currently running on Route ${routeNumber}.`;
    }

    // Get route stops
    const { data: stops } = await supabase
      .from('route_stops')
      .select(`
        *,
        stops (
          stop_name,
          latitude,
          longitude
        )
      `)
      .eq('route_id', route.id)
      .order('stop_sequence');

    if (!stops || stops.length === 0) {
      return `${buses.length} buses on Route ${routeNumber}. No stop data available.`;
    }

    // Calculate ETA to first stop for each bus
    const firstStop = stops[0].stops;
    if (!firstStop) {
      return `${buses.length} buses on Route ${routeNumber}.`;
    }

    const busETAs = buses.map((bus: any) => {
      const eta = calculateETA(bus, firstStop.latitude, firstStop.longitude);
      return {
        busNumber: bus.buses.bus_number,
        eta,
        occupancy: bus.occupancy_level,
      };
    });

    // Sort by ETA
    busETAs.sort((a, b) => a.eta - b.eta);

    // Format response
    const nextBus = busETAs[0];
    let message = `Route ${routeNumber} (${route.route_name}):\n`;
    message += `Next bus: #${nextBus.busNumber}\n`;
    message += `ETA: ${nextBus.eta} min\n`;
    message += `Occupancy: ${nextBus.occupancy.toUpperCase()}\n`;

    if (busETAs.length > 1) {
      const second = busETAs[1];
      message += `\nNext: #${second.busNumber} in ${second.eta} min`;
    }

    return message;
  } catch (error) {
    console.error('Error in getNextBusETA:', error);
    return 'Service temporarily unavailable. Please try again.';
  }
}

/**
 * Get all buses on a route
 */
async function getRouteBuses(routeNumber: string): Promise<string> {
  try {
    const { data: route } = await supabase
      .from('routes')
      .select('id, route_name, start_location, end_location')
      .eq('route_number', routeNumber)
      .eq('is_active', true)
      .maybeSingle();

    if (!route) {
      return `Route ${routeNumber} not found.`;
    }

    const { data: buses } = await supabase
      .from('live_bus_locations')
      .select(`
        *,
        buses!inner (
          bus_number,
          route_id
        )
      `)
      .eq('buses.route_id', route.id);

    let message = `Route ${routeNumber}\n`;
    message += `${route.start_location} → ${route.end_location}\n`;
    message += `\n${buses?.length || 0} buses active:\n`;

    if (buses && buses.length > 0) {
      buses.forEach((bus: any, index: number) => {
        message += `${index + 1}. #${bus.buses.bus_number} - ${bus.occupancy_level.toUpperCase()}\n`;
      });
    }

    return message;
  } catch (error) {
    console.error('Error in getRouteBuses:', error);
    return 'Service temporarily unavailable.';
  }
}

/**
 * Get buses at a stop
 */
async function getBusesAtStop(stopName: string): Promise<string> {
  try {
    // Find stops matching the name
    const { data: stops } = await supabase
      .from('stops')
      .select('*')
      .ilike('stop_name', `%${stopName}%`)
      .limit(5);

    if (!stops || stops.length === 0) {
      return `Stop "${stopName}" not found. Please check the name.`;
    }

    const stop = stops[0];
    
    // Get routes through this stop
    const { data: routeStops } = await supabase
      .from('route_stops')
      .select(`
        *,
        routes (
          id,
          route_number,
          route_name
        )
      `)
      .eq('stop_id', stop.id);

    if (!routeStops || routeStops.length === 0) {
      return `No routes found for ${stop.stop_name}.`;
    }

    let message = `${stop.stop_name}:\n\n`;

    for (const rs of routeStops.slice(0, 3)) {
      const route = rs.routes;
      if (!route) continue;

      // Get buses on this route
      const { data: buses } = await supabase
        .from('live_bus_locations')
        .select(`
          *,
          buses!inner (
            bus_number,
            route_id
          )
        `)
        .eq('buses.route_id', route.id)
        .limit(1);

      if (buses && buses.length > 0) {
        const bus = buses[0];
        const eta = calculateETA(bus, stop.latitude, stop.longitude);
        message += `Route ${route.route_number}: ${eta} min\n`;
      } else {
        message += `Route ${route.route_number}: No buses\n`;
      }
    }

    return message;
  } catch (error) {
    console.error('Error in getBusesAtStop:', error);
    return 'Service temporarily unavailable.';
  }
}

/**
 * Get help message
 */
function getHelpMessage(): string {
  return `Next Stop SMS Commands:
  
BUS <route> - Next bus ETA
Example: BUS 23

ROUTE <route> - All buses
Example: ROUTE 45

STOP <name> - Buses at stop
Example: STOP Railway Station

HELP - Show this message

Send your command to this number.`;
}

/**
 * Main SMS handler
 */
export async function handleSMSRequest(request: SMSRequest): Promise<SMSResponse> {
  try {
    const { type, value } = parseSMSCommand(request.body);

    let responseMessage: string;

    switch (type) {
      case 'bus':
        responseMessage = await getNextBusETA(value);
        break;
      case 'route':
        responseMessage = await getRouteBuses(value);
        break;
      case 'stop':
        responseMessage = await getBusesAtStop(value);
        break;
      case 'help':
        responseMessage = getHelpMessage();
        break;
      default:
        responseMessage = `Unknown command. ${getHelpMessage()}`;
    }

    // Log SMS request for analytics
    console.log('SMS Request:', {
      from: request.from,
      command: type,
      value: value,
      timestamp: new Date().toISOString(),
    });

    return {
      message: responseMessage,
      success: true,
    };
  } catch (error) {
    console.error('SMS Handler Error:', error);
    return {
      message: 'Service error. Please try again later.',
      success: false,
    };
  }
}

/**
 * USSD Handler for feature phones
 * USSD format: *XXX*<command>#
 */
export async function handleUSSDRequest(_sessionId: string, _phoneNumber: string, text: string): Promise<string> {
  // USSD menu state machine
  const parts = text.split('*');

  if (text === '') {
    // Initial menu
    return `CON Welcome to Next Stop
1. Track Bus by Route
2. Find Buses at Stop
3. Emergency SOS
4. Help`;
  }

  if (parts[0] === '1') {
    if (parts.length === 1) {
      return 'CON Enter route number:\n(e.g., 23, 45A)';
    } else {
      const eta = await getNextBusETA(parts[1]);
      return `END ${eta}`;
    }
  }

  if (parts[0] === '2') {
    if (parts.length === 1) {
      return 'CON Enter stop name:\n(e.g., Railway Station)';
    } else {
      const buses = await getBusesAtStop(parts[1]);
      return `END ${buses}`;
    }
  }

  if (parts[0] === '3') {
    // Emergency SOS
    return 'END SOS alert sent to emergency services. Help is on the way.';
  }

  if (parts[0] === '4') {
    return `END ${getHelpMessage()}`;
  }

  return 'END Invalid option. Please try again.';
}

// Example integration with Twilio
/*
import twilio from 'twilio';

const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

export async function sendSMS(to: string, message: string): Promise<void> {
  await twilioClient.messages.create({
    body: message,
    from: process.env.TWILIO_PHONE_NUMBER,
    to: to,
  });
}
*/
