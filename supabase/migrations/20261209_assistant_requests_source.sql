-- Where each assistant message comes from: the home page of the site ('web') or the clients'
-- mobile apps ('app'). App conversations are people who already have an account, so they are
-- counted apart from the site's. Logic: src/lib/assistant-usage.ts.
-- Apply by hand in the Supabase SQL Editor.

ALTER TABLE assistant_requests
  ADD COLUMN IF NOT EXISTS source TEXT NOT NULL DEFAULT 'web' CHECK (source IN ('web', 'app'));

-- Same view, now also split by source (new column at the end, as REPLACE requires).
CREATE OR REPLACE VIEW assistant_daily WITH (security_invoker = true) AS
SELECT
  (created_at AT TIME ZONE 'America/Mexico_City')::date AS day,
  lang,
  count(DISTINCT conversation_id) AS conversations,
  count(*) AS messages,
  count(DISTINCT conversation_id) FILTER (WHERE lead_saved) AS conversations_with_lead,
  source
FROM assistant_requests
GROUP BY 1, 2, 6
ORDER BY 1 DESC, 2, 6;
