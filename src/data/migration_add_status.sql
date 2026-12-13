-- Migration: Add status column to cars table
-- Run this SQL in your Supabase SQL editor

ALTER TABLE cars ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'pending';

-- Update existing cars: set status based on is_approved
UPDATE cars SET status = 'approved' WHERE is_approved = true;
UPDATE cars SET status = 'pending' WHERE is_approved = false OR is_approved IS NULL;

-- Add index for status column for faster queries
CREATE INDEX IF NOT EXISTS idx_cars_status ON cars(status);

-- Verify the migration
SELECT column_name, data_type, column_default 
FROM information_schema.columns 
WHERE table_name = 'cars' AND column_name = 'status';