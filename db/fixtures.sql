BEGIN;
DO $$
DECLARE
  item record;
  uid uuid;
  wid uuid;
  did uuid;
BEGIN
  FOR item IN SELECT * FROM (VALUES
    ('school','Class 6','Equivalent fractions','Multiplying the numerator and denominator by the same positive integer keeps the fraction equal.'),
    ('graduate','Postgraduate','Bayesian updating','For a Bernoulli model with a Beta(a,b) prior, s successes and f failures yield a Beta(a+s,b+f) posterior.')
  ) AS examples(slug, grade, lesson, body)
  LOOP
    uid := md5('pilot-user-' || item.slug)::uuid;
    wid := md5('pilot-space-' || item.slug)::uuid;
    did := md5('pilot-doc-' || item.slug)::uuid;
    INSERT INTO learners VALUES (uid, 'pilot-' || item.slug) ON CONFLICT DO NOTHING;
    INSERT INTO profiles (learner_id, level) VALUES (uid,item.grade) ON CONFLICT DO NOTHING;
    INSERT INTO workspaces VALUES (wid,uid,'My studies') ON CONFLICT DO NOTHING;
    INSERT INTO documents VALUES (did,uid,wid,item.lesson) ON CONFLICT DO NOTHING;
    INSERT INTO pages VALUES (uid,did,1,item.body) ON CONFLICT DO NOTHING;
    INSERT INTO topics VALUES (uid,did,1,item.lesson) ON CONFLICT DO NOTHING;
  END LOOP;
END $$;
COMMIT;
