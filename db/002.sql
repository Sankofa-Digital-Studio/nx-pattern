BEGIN;
CREATE SCHEMA nx;
REVOKE ALL ON SCHEMA nx FROM PUBLIC;
CREATE TABLE nx.member(
 username text PRIMARY KEY, org uuid NOT NULL, duty text NOT NULL CHECK(duty IN ('submitter','reviewer','approver','observer')),
 verifier text NOT NULL, enabled boolean NOT NULL DEFAULT true
);
CREATE TABLE nx.session(token text PRIMARY KEY, username text REFERENCES nx.member NOT NULL, expires timestamptz NOT NULL);
CREATE TABLE nx.throttle(bucket text PRIMARY KEY, hits int NOT NULL, resets timestamptz NOT NULL);
CREATE TABLE nx.log(
 org uuid NOT NULL, revision integer NOT NULL, actor text REFERENCES nx.member NOT NULL, duty text NOT NULL,
 action text NOT NULL, body jsonb NOT NULL, created timestamptz DEFAULT clock_timestamp() NOT NULL,
 PRIMARY KEY(org,revision)
);
CREATE FUNCTION nx.authorize_event() RETURNS trigger LANGUAGE plpgsql SET search_path=pg_catalog,nx AS $$
DECLARE previous text; author text; checked text;
BEGIN
 IF NOT EXISTS(SELECT 1 FROM member WHERE username=NEW.actor AND duty=NEW.duty AND org=NEW.org AND enabled) THEN RAISE EXCEPTION 'membership' USING ERRCODE='42501'; END IF;
 SELECT action INTO previous FROM log WHERE org=NEW.org AND action IN ('submit','return','verify','approve','reject') ORDER BY revision DESC LIMIT 1;
 SELECT actor INTO author FROM log WHERE org=NEW.org AND action='submit' ORDER BY revision DESC LIMIT 1;
 SELECT actor INTO checked FROM log WHERE org=NEW.org AND action='verify' ORDER BY revision DESC LIMIT 1;
 IF NEW.duty='observer' OR (
  (NEW.action IN ('brief','baseline','assignment','submit') AND NEW.duty='submitter' AND coalesce(previous,'new') IN ('new','return','reject'))
  OR (NEW.action IN ('verify','return') AND NEW.duty='reviewer' AND previous='submit' AND NEW.actor<>author)
  OR (NEW.action IN ('approve','reject') AND NEW.duty='approver' AND previous='verify' AND NEW.actor<>author AND NEW.actor<>checked)
  OR (NEW.action IN ('budget','business','finance') AND NEW.duty='approver' AND coalesce(previous,'new')<>'approve')
  OR (NEW.action='observation' AND NEW.duty IN ('submitter','reviewer') AND coalesce(previous,'new')<>'approve')
  OR NEW.action='acknowledge'
 ) IS NOT TRUE THEN RAISE EXCEPTION 'not permitted' USING ERRCODE='42501'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER guard BEFORE INSERT ON nx.log FOR EACH ROW EXECUTE FUNCTION nx.authorize_event();
GRANT USAGE ON SCHEMA nx TO nx_workflow;
GRANT SELECT ON nx.member TO nx_workflow;
GRANT SELECT,INSERT,DELETE ON nx.session TO nx_workflow;
GRANT SELECT,INSERT,UPDATE ON nx.throttle TO nx_workflow;
GRANT SELECT,INSERT ON nx.log TO nx_workflow;
ALTER TABLE nx.log ENABLE ROW LEVEL SECURITY;
CREATE POLICY workspace ON nx.log TO nx_workflow USING (org::text=current_setting('nx.org',true)) WITH CHECK (org::text=current_setting('nx.org',true));
COMMIT;
