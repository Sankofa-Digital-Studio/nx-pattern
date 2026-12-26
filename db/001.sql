BEGIN;
CREATE SCHEMA IF NOT EXISTS pilot;
REVOKE ALL ON SCHEMA pilot FROM PUBLIC;
CREATE TABLE IF NOT EXISTS pilot.commitment (
 id text PRIMARY KEY, municipality text NOT NULL, period text NOT NULL, target integer NOT NULL CHECK(target>=0),
 actual integer CHECK(actual>=0), source text NOT NULL, status text NOT NULL CHECK(status IN ('target_only','disputed','reviewed')),
 CHECK(status!='target_only' OR actual IS NULL)
);
CREATE TABLE IF NOT EXISTS pilot.review_event (
 event_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 commitment_id text NOT NULL REFERENCES pilot.commitment, organisation uuid NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(), actor text NOT NULL DEFAULT session_user,
 kind text NOT NULL CHECK(kind IN ('request','evidence','correction','dispute','decision')), evidence_ref text NOT NULL
);
ALTER TABLE pilot.review_event ENABLE ROW LEVEL SECURITY;
ALTER TABLE pilot.review_event FORCE ROW LEVEL SECURITY;
REVOKE ALL ON ALL TABLES IN SCHEMA pilot FROM PUBLIC;
INSERT INTO pilot.commitment VALUES ('BS5','Matjhabeng','2025/26 Q1',25,NULL,'https://www.matjhabengmunicipality.co.za/assets/resources/budget/sdbip/2025_26/2025-2026%20SDBIP%2023.06.2025.pdf#page=52','target_only') ON CONFLICT DO NOTHING;
CREATE OR REPLACE VIEW pilot.public_target AS SELECT id,municipality,period,target,source,status FROM pilot.commitment WHERE id='BS5' AND status='target_only';
GRANT USAGE ON SCHEMA pilot TO nx_preview;
GRANT SELECT ON pilot.public_target TO nx_preview;
ALTER ROLE nx_preview SET statement_timeout='4s';
COMMIT;
