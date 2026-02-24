-- Add cached_result column to analyze_requests table
ALTER TABLE analyze_requests ADD COLUMN cached_result BOOLEAN DEFAULT FALSE;

-- Create index for filtered queries
CREATE INDEX idx_analyze_requests_cached_result ON analyze_requests (cached_result);
