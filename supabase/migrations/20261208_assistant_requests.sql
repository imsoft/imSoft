-- Usage record of the site assistant (the chat on the home page): one row per message a
-- visitor sends. The server uses it to limit use across instances and to measure how many
-- conversations end with the visitor leaving their contact details. The text of the
-- conversation is not stored. Logic: src/lib/assistant-usage.ts.
-- Apply by hand in the Supabase SQL Editor.

CREATE TABLE IF NOT EXISTS assistant_requests (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  -- Keyed hash of the visitor's address, never the address itself.
  ip_hash TEXT NOT NULL,
  conversation_id UUID NOT NULL,
  lang TEXT NOT NULL CHECK (lang IN ('es', 'en')),
  -- Which message of the visitor this is within the conversation, from 1.
  user_turn INT NOT NULL CHECK (user_turn >= 1),
  lead_saved BOOLEAN NOT NULL DEFAULT false
);

CREATE INDEX IF NOT EXISTS assistant_requests_created_idx ON assistant_requests (created_at);
CREATE INDEX IF NOT EXISTS assistant_requests_address_idx ON assistant_requests (ip_hash, created_at);
CREATE INDEX IF NOT EXISTS assistant_requests_conversation_idx ON assistant_requests (conversation_id);

-- No policies: only the server (service role) reads and writes it.
ALTER TABLE assistant_requests ENABLE ROW LEVEL SECURITY;

-- Per day (Mexico City time): conversations started, messages received, and conversations
-- in which the visitor left their contact details.
CREATE OR REPLACE VIEW assistant_daily WITH (security_invoker = true) AS
SELECT
  (created_at AT TIME ZONE 'America/Mexico_City')::date AS day,
  lang,
  count(DISTINCT conversation_id) AS conversations,
  count(*) AS messages,
  count(DISTINCT conversation_id) FILTER (WHERE lead_saved) AS conversations_with_lead
FROM assistant_requests
GROUP BY 1, 2
ORDER BY 1 DESC, 2;
