-- Additional tables for enhanced features

-- Emergency contacts table
CREATE TABLE IF NOT EXISTS emergency_contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  phone text NOT NULL,
  relationship text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE emergency_contacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own emergency contacts"
  ON emergency_contacts FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  type text NOT NULL CHECK (type IN ('sos_alert', 'incident', 'delay', 'general')),
  title text NOT NULL,
  message text,
  data jsonb,
  read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notifications"
  ON notifications FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Authorities can create notifications"
  ON notifications FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'authority'
    )
  );

CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_emergency_contacts_user ON emergency_contacts(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(read);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON notifications(type);

-- Analytics table for route performance
CREATE TABLE IF NOT EXISTS route_analytics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  route_id uuid REFERENCES routes(id) ON DELETE CASCADE NOT NULL,
  date date DEFAULT CURRENT_DATE,
  total_trips integer DEFAULT 0,
  average_delay_minutes numeric(5,2) DEFAULT 0,
  total_passengers_estimate integer DEFAULT 0,
  peak_congestion_time time,
  created_at timestamptz DEFAULT now(),
  UNIQUE(route_id, date)
);

ALTER TABLE route_analytics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authorities can view analytics"
  ON route_analytics FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'authority'
    )
  );

CREATE INDEX IF NOT EXISTS idx_route_analytics_route ON route_analytics(route_id);
CREATE INDEX IF NOT EXISTS idx_route_analytics_date ON route_analytics(date);

-- Function to calculate route statistics
CREATE OR REPLACE FUNCTION calculate_route_stats(p_route_id uuid, p_date date)
RETURNS TABLE (
  total_trips bigint,
  avg_delay numeric,
  peak_hour integer
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COUNT(*) as total_trips,
    0::numeric as avg_delay,
    EXTRACT(HOUR FROM MIN(started_at))::integer as peak_hour
  FROM trips
  WHERE route_id = p_route_id
    AND DATE(started_at) = p_date
    AND status = 'completed';
END;
$$ LANGUAGE plpgsql;
