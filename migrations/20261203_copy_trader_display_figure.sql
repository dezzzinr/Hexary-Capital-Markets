ALTER TABLE copy_traders
  ADD COLUMN IF NOT EXISTS display_subscriber_count integer NOT NULL DEFAULT 0;
