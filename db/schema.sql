BEGIN;
CREATE EXTENSION IF NOT EXISTS vector;
CREATE TABLE IF NOT EXISTS learners (
  id uuid PRIMARY KEY,
  subject_id text UNIQUE NOT NULL
);
CREATE TABLE IF NOT EXISTS profiles (
  learner_id uuid PRIMARY KEY REFERENCES learners ON DELETE CASCADE,
  level text NOT NULL,
  language text NOT NULL DEFAULT 'en'
);
CREATE TABLE IF NOT EXISTS workspaces (
  id uuid PRIMARY KEY,
  owner_id uuid NOT NULL REFERENCES learners ON DELETE CASCADE,
  title text NOT NULL,
  UNIQUE (owner_id, id)
);
CREATE TABLE IF NOT EXISTS documents (
  id uuid PRIMARY KEY,
  owner_id uuid NOT NULL,
  workspace_id uuid NOT NULL,
  title text NOT NULL,
  UNIQUE (owner_id, id),
  FOREIGN KEY (owner_id, workspace_id) REFERENCES workspaces(owner_id, id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS documents_workspace ON documents(owner_id, workspace_id);
CREATE TABLE IF NOT EXISTS pages (
  owner_id uuid NOT NULL,
  document_id uuid NOT NULL,
  page_number integer NOT NULL CHECK (page_number > 0),
  body text NOT NULL,
  PRIMARY KEY (owner_id, document_id, page_number),
  FOREIGN KEY (owner_id, document_id) REFERENCES documents(owner_id, id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS topics (
  owner_id uuid NOT NULL,
  document_id uuid NOT NULL,
  page_number integer NOT NULL,
  title text NOT NULL,
  PRIMARY KEY (owner_id, document_id, page_number, title),
  FOREIGN KEY (owner_id, document_id, page_number) REFERENCES pages ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS access_keys (
  learner_id uuid PRIMARY KEY REFERENCES learners ON DELETE CASCADE,
  digest bytea UNIQUE NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  digest bytea PRIMARY KEY,
  learner_id uuid NOT NULL REFERENCES learners ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS session_owner ON sessions(learner_id);
CREATE TABLE IF NOT EXISTS notebooks (
  workspace_id uuid PRIMARY KEY REFERENCES workspaces ON DELETE CASCADE,
  body text NOT NULL DEFAULT '' CHECK (length(body) <= 16000)
);
COMMIT;
