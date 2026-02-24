-- Create enum types
CREATE TYPE analyze_status AS ENUM ('in_progress', 'success', 'error');
CREATE TYPE chart_type AS ENUM ('bar', 'line', 'pie', 'funnel', 'bar-grouped');

-- Create analyze_requests table
CREATE TABLE analyze_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  status analyze_status NOT NULL DEFAULT 'in_progress',
  request_text TEXT NOT NULL,
  request_type chart_type,
  response JSONB,
  error_message TEXT,
  duration_ms INTEGER,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_analyze_requests_created_at ON analyze_requests (created_at DESC);
CREATE INDEX idx_analyze_requests_updated_at ON analyze_requests (updated_at DESC);
CREATE INDEX idx_analyze_requests_status ON analyze_requests (status);
CREATE INDEX idx_analyze_requests_request_type ON analyze_requests (request_type);
CREATE INDEX idx_analyze_requests_created_at_status ON analyze_requests (created_at DESC, status);

-- Create a function to update the updated_at column
CREATE OR REPLACE FUNCTION update_analyze_requests_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create a trigger to automatically update updated_at
CREATE TRIGGER trigger_analyze_requests_updated_at
BEFORE UPDATE ON analyze_requests
FOR EACH ROW
EXECUTE FUNCTION update_analyze_requests_updated_at();
