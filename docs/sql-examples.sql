-- Examples for the lab report. The web application always uses parameterized SQL.
-- Load these statements in one psql session. For EXECUTE, replace the example
-- user and attempt IDs with rows from your demo account. Wrap mutations in
-- BEGIN and ROLLBACK when you only want to demonstrate the queries.

-- SELECT: show one authenticated player's latest attempts.
PREPARE lab_list (bigint) AS
SELECT id, score, note, created_at
FROM quiz_attempts
WHERE user_id = $1
ORDER BY created_at DESC, id DESC;

-- INSERT: persist a completed browser run.
PREPARE lab_insert (bigint, uuid, smallint, varchar) AS
INSERT INTO quiz_attempts (user_id, run_id, score, note)
VALUES ($1, $2, $3, $4)
RETURNING id;

-- UPDATE: only the note is editable.
PREPARE lab_update (varchar, bigint, bigint) AS
UPDATE quiz_attempts
SET note = $1
WHERE id = $2 AND user_id = $3;

-- DELETE: delete only the current player's record.
PREPARE lab_delete (bigint, bigint) AS
DELETE FROM quiz_attempts
WHERE id = $1 AND user_id = $2;

-- Best persistent star for an authenticated player.
PREPARE lab_best (bigint) AS
SELECT MAX(score) AS best_score
FROM quiz_attempts
WHERE user_id = $1;

-- Example calls, using user ID 1 and attempt ID 2:
-- EXECUTE lab_list(1);
-- EXECUTE lab_insert(1, 'f8a5e5dd-e496-4039-8e73-46c0d1682938', 8, 'Demo');
-- EXECUTE lab_update('Edited note', 2, 1);
-- EXECUTE lab_delete(2, 1);
-- EXECUTE lab_best(1);
