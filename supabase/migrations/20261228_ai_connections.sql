-- AI assistants (Claude, ChatGPT…) a client has allowed to read their imSoft panel.
-- One row per permission: it starts when the client approves (with a single-use code), the
-- assistant exchanges the code for tokens, and it ends when the client or the assistant
-- revokes it. Only hashes are stored: neither the code nor the tokens can be recovered.
-- Logic: src/lib/ai-connector/store.ts.
-- Apply by hand in the Supabase SQL Editor. Safe to run more than once.

CREATE TABLE IF NOT EXISTS ai_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  client_id TEXT NOT NULL,
  -- Name shown to the client. It comes from the redirect host, not from what the assistant says.
  client_name TEXT NOT NULL,
  redirect_uri TEXT NOT NULL,
  code_hash TEXT UNIQUE,
  code_challenge TEXT NOT NULL,
  code_expires_at TIMESTAMPTZ NOT NULL,
  access_hash TEXT UNIQUE,
  access_expires_at TIMESTAMPTZ,
  refresh_hash TEXT UNIQUE,
  refresh_expires_at TIMESTAMPTZ,
  -- Last refresh token already used: seeing it again means it leaked.
  previous_refresh_hash TEXT,
  refreshed_at TIMESTAMPTZ,
  -- Null until the assistant finishes connecting.
  connected_at TIMESTAMPTZ,
  last_used_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS ai_connections_user_idx ON ai_connections (user_id);
CREATE INDEX IF NOT EXISTS ai_connections_previous_refresh_idx ON ai_connections (previous_refresh_hash);

-- No policies: only the server (service role) reads and writes it.
ALTER TABLE ai_connections ENABLE ROW LEVEL SECURITY;
