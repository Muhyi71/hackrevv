-- SOS Alerts Table
CREATE TABLE IF NOT EXISTS sos_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  user_type TEXT NOT NULL CHECK (user_type IN ('commuter', 'conductor')),
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'responded', 'resolved', 'false_alarm')),
  description TEXT,
  responded_by UUID REFERENCES auth.users(id),
  responded_at TIMESTAMP WITH TIME ZONE,
  resolved_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_sos_alerts_status ON sos_alerts(status);
CREATE INDEX IF NOT EXISTS idx_sos_alerts_created_at ON sos_alerts(created_at);
CREATE INDEX IF NOT EXISTS idx_sos_alerts_user_id ON sos_alerts(user_id);

-- Enable Row Level Security
ALTER TABLE sos_alerts ENABLE ROW LEVEL SECURITY;

-- Policies for SOS alerts
CREATE POLICY "Anyone can insert SOS alerts"
  ON sos_alerts FOR INSERT
  TO authenticated, anon
  WITH CHECK (true);

CREATE POLICY "Anyone can view active SOS alerts"
  ON sos_alerts FOR SELECT
  TO authenticated, anon
  USING (status = 'active');

CREATE POLICY "Authorities can update SOS alerts"
  ON sos_alerts FOR UPDATE
  TO authenticated
  USING (true);

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_sos_alerts_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_sos_alerts_timestamp
  BEFORE UPDATE ON sos_alerts
  FOR EACH ROW
  EXECUTE FUNCTION update_sos_alerts_updated_at();

-- Add comments
COMMENT ON TABLE sos_alerts IS 'Emergency SOS alerts from commuters and conductors';
COMMENT ON COLUMN sos_alerts.user_type IS 'Type of user who triggered the alert (commuter or conductor)';
COMMENT ON COLUMN sos_alerts.status IS 'Current status of the alert (active, responded, resolved, false_alarm)';
