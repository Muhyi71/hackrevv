// Enhanced SOS and Emergency Alert System

import { supabase } from '../lib/supabase';

export interface EmergencyContact {
  name: string;
  phone: string;
  relationship: string;
}

export interface SOSAlert {
  id: string;
  userId: string;
  busId?: string;
  latitude: number;
  longitude: number;
  timestamp: string;
  type: 'breakdown' | 'medical' | 'accident' | 'threat' | 'other';
  status: 'active' | 'responded' | 'resolved';
  description?: string;
}

/**
 * Trigger SOS alert - sends to emergency services, depot, and registered contacts
 */
export async function triggerSOSAlert(
  userId: string,
  busId: string | undefined,
  type: 'breakdown' | 'medical' | 'accident' | 'threat' | 'other',
  description?: string
): Promise<{ success: boolean; alertId?: string; error?: string }> {
  try {
    // Get current location
    const position = await getCurrentPosition();
    
    if (!position) {
      return { success: false, error: 'Unable to get location' };
    }

    const { latitude, longitude } = position;

    // Create incident in database
    const { data: incident, error: incidentError } = await supabase
      .from('incidents')
      .insert({
        bus_id: busId,
        conductor_id: userId,
        incident_type: 'sos',
        description: `SOS: ${type}${description ? ' - ' + description : ''}`,
        latitude,
        longitude,
        status: 'open',
      })
      .select()
      .single();

    if (incidentError || !incident) {
      console.error('Error creating SOS incident:', incidentError);
      return { success: false, error: 'Failed to create alert' };
    }

    // Get user profile for contact info
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, phone')
      .eq('id', userId)
      .single();

    // Get bus information if available
    let busInfo = '';
    if (busId) {
      const { data: bus } = await supabase
        .from('buses')
        .select(`
          bus_number,
          routes (
            route_number,
            route_name
          )
        `)
        .eq('id', busId)
        .single();

      if (bus) {
        busInfo = `Bus: ${bus.bus_number} (Route ${(bus as any).routes?.route_number})`;
      }
    }

    // Prepare alert message
    const alertMessage = `
🚨 EMERGENCY SOS ALERT 🚨

Type: ${type.toUpperCase()}
${description ? `Details: ${description}` : ''}

User: ${profile?.full_name || 'Unknown'}
Phone: ${profile?.phone || 'N/A'}
${busInfo}

Location: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}
Google Maps: https://maps.google.com/?q=${latitude},${longitude}

Time: ${new Date().toLocaleString()}

This is an automated emergency alert from Next Stop Bus Tracking System.
    `.trim();

    // Send notifications
    const notificationPromises: Promise<any>[] = [];

    // 1. Notify emergency services
    const emergencyContacts = (import.meta.env.VITE_EMERGENCY_CONTACTS || '').split(',');
    emergencyContacts.forEach((contact: string) => {
      if (contact.trim()) {
        notificationPromises.push(sendSMSNotification(contact.trim(), alertMessage));
      }
    });

    // 2. Notify depot
    const depotContact = import.meta.env.VITE_DEPOT_CONTACT;
    if (depotContact) {
      notificationPromises.push(sendSMSNotification(depotContact, alertMessage));
    }

    // 3. Notify user's emergency contacts
    const { data: userContacts } = await supabase
      .from('emergency_contacts')
      .select('*')
      .eq('user_id', userId);

    if (userContacts) {
      userContacts.forEach((contact: any) => {
        notificationPromises.push(
          sendSMSNotification(
            contact.phone,
            `Emergency alert from ${profile?.full_name || 'your contact'}. Location: https://maps.google.com/?q=${latitude},${longitude}`
          )
        );
      });
    }

    // 4. Send push notification to all authority users
    notificationPromises.push(notifyAuthorities(alertMessage, latitude, longitude));

    // 5. Create browser notification
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('🚨 SOS Alert Sent', {
        body: 'Emergency services and contacts have been notified',
        icon: '/icons/icon-192x192.png',
        requireInteraction: true,
      });
    }

    // Wait for all notifications to be sent (don't block on errors)
    await Promise.allSettled(notificationPromises);

    // Log the alert
    console.log('SOS Alert triggered:', {
      incidentId: incident.id,
      type,
      location: { latitude, longitude },
      timestamp: new Date().toISOString(),
    });

    return { success: true, alertId: incident.id };
  } catch (error) {
    console.error('Error triggering SOS alert:', error);
    return { success: false, error: 'Failed to trigger alert' };
  }
}

/**
 * Get current GPS position with timeout
 */
function getCurrentPosition(timeout = 10000): Promise<{ latitude: number; longitude: number } | null> {
  return new Promise((resolve) => {
    if (!('geolocation' in navigator)) {
      resolve(null);
      return;
    }

    const timeoutId = setTimeout(() => {
      resolve(null);
    }, timeout);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        clearTimeout(timeoutId);
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (error) => {
        clearTimeout(timeoutId);
        console.error('Geolocation error:', error);
        resolve(null);
      },
      {
        enableHighAccuracy: true,
        timeout: timeout - 1000,
        maximumAge: 0,
      }
    );
  });
}

/**
 * Send SMS notification (placeholder - implement with your SMS provider)
 */
async function sendSMSNotification(phoneNumber: string, message: string): Promise<void> {
  // This would integrate with Twilio, AWS SNS, or other SMS service
  console.log(`[SMS] Sending to ${phoneNumber}:`, message);

  // Example Twilio integration (requires backend)
  /*
  const response = await fetch('/api/send-sms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      to: phoneNumber,
      message: message,
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to send SMS');
  }
  */
}

/**
 * Notify all authority users via database trigger or push
 */
async function notifyAuthorities(message: string, lat: number, lng: number): Promise<void> {
  try {
    // Get all authority users
    const { data: authorities } = await supabase
      .from('profiles')
      .select('id, full_name')
      .eq('role', 'authority');

    if (!authorities) return;

    // Create notifications in database
    const notifications = authorities.map((auth: any) => ({
      user_id: auth.id,
      type: 'sos_alert',
      title: '🚨 Emergency SOS Alert',
      message: message,
      data: { latitude: lat, longitude: lng },
      read: false,
    }));

    await supabase.from('notifications').insert(notifications);

    console.log(`Notified ${authorities.length} authority users`);
  } catch (error) {
    console.error('Error notifying authorities:', error);
  }
}

/**
 * Add emergency contact for a user
 */
export async function addEmergencyContact(
  userId: string,
  contact: EmergencyContact
): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase.from('emergency_contacts').insert({
      user_id: userId,
      name: contact.name,
      phone: contact.phone,
      relationship: contact.relationship,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

/**
 * Get user's emergency contacts
 */
export async function getEmergencyContacts(userId: string): Promise<EmergencyContact[]> {
  try {
    const { data, error } = await supabase
      .from('emergency_contacts')
      .select('*')
      .eq('user_id', userId);

    if (error) {
      console.error('Error fetching emergency contacts:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Error fetching emergency contacts:', error);
    return [];
  }
}

/**
 * Test SOS system (for development/testing only)
 */
export async function testSOSSystem(userId: string): Promise<void> {
  console.log('🧪 Testing SOS System...');
  
  const result = await triggerSOSAlert(
    userId,
    undefined,
    'other',
    'TEST ALERT - This is a test of the SOS system'
  );

  if (result.success) {
    console.log('✅ SOS Test successful. Alert ID:', result.alertId);
  } else {
    console.error('❌ SOS Test failed:', result.error);
  }
}
