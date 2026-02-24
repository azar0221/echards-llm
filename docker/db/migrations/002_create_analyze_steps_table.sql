-- Create enum for step status
CREATE TYPE step_status AS ENUM ('pending', 'in_progress', 'success', 'error');

-- Create analyze_steps table
CREATE TABLE analyze_steps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  analyze_request_id UUID NOT NULL REFERENCES analyze_requests(id) ON DELETE CASCADE,
  step_order INTEGER NOT NULL,
  step_name VARCHAR(255) NOT NULL,
  status step_status NOT NULL DEFAULT 'pending',
  message TEXT,
  duration_ms INTEGER,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_analyze_steps_analyze_request_id ON analyze_steps (analyze_request_id);
CREATE INDEX idx_analyze_steps_created_at ON analyze_steps (created_at DESC);
CREATE INDEX idx_analyze_steps_status ON analyze_steps (status);
CREATE INDEX idx_analyze_steps_analyze_request_id_order ON analyze_steps (analyze_request_id, step_order);

-- Create a function to update the updated_at column
CREATE OR REPLACE FUNCTION update_analyze_steps_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create a trigger to automatically update updated_at
CREATE TRIGGER trigger_analyze_steps_updated_at
BEFORE UPDATE ON analyze_steps
FOR EACH ROW
EXECUTE FUNCTION update_analyze_steps_updated_at();
