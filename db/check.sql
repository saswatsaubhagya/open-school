DO $$
BEGIN
  IF (SELECT count(*) FROM topics WHERE owner_id IN
      (SELECT id FROM learners WHERE subject_id IN ('pilot-school','pilot-graduate'))) <> 2 THEN
    RAISE EXCEPTION 'expected two pilot topics';
  END IF;
  BEGIN
    INSERT INTO pages VALUES (md5('pilot-user-school')::uuid, md5('pilot-doc-graduate')::uuid, 2,'invalid');
    RAISE EXCEPTION 'cross-owner page accepted';
  EXCEPTION WHEN foreign_key_violation THEN NULL;
  END;
  BEGIN
    INSERT INTO pages VALUES (md5('pilot-user-school')::uuid, gen_random_uuid(), 1,'invalid');
    RAISE EXCEPTION 'orphan page accepted';
  EXCEPTION WHEN foreign_key_violation THEN NULL;
  END;
END $$;
