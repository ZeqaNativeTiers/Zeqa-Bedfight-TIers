-- Run this in your PostgreSQL database to create the required table.
-- Example: psql -U postgres -d bedfight_bot -f setup.sql

CREATE TABLE IF NOT EXISTS bedfight_results (
  id          SERIAL PRIMARY KEY,
  member_id   TEXT NOT NULL,
  member_username TEXT NOT NULL,
  tester_id   TEXT NOT NULL,
  tester_username TEXT NOT NULL,
  tier_before TEXT NOT NULL,
  tier_after  TEXT NOT NULL,
  wins_player INTEGER NOT NULL,
  wins_tester INTEGER NOT NULL,
  tested_at   TIMESTAMP DEFAULT NOW() NOT NULL
);
