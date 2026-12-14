# Open School

A study desk for students from kindergarten through postgraduate study. This first pilot focuses on independent reading, practice and revision for Class 6 and postgraduate learners.

## Run the student app

Use Node 24 on Linux or macOS. From the repository root run

    cd web
    npm ci
    npm run dev -- -H 127.0.0.1

Open http://127.0.0.1:3000. The guest desk works independently of the API. For the private notebook, start the services below as well. Run npm test, npm run check and npm run build for unit tests, type checking and the production build.

### Try the pilot

Both lessons are original examples for this project. On desktop the library is on the left and notes on the right. On phones scroll below the lesson for notes and the library.

1. Choose **Equivalent fractions**. Read the diagram on page 1. Search for "numerator" and open page 2. Write the rule in your notes. Try 2/6 to see corrective feedback. Choose Review page 2 and retry with **4/8**.
2. Open **Bayesian updating**. Compare the prior on page 1 with the posterior rule on page 2. Choose **Beta(6, 5)** for four successes and two failures with a Beta(2, 3) prior.
3. Search for "brand" in the first lesson or "sample location" in the second. Neither source gives that information. Expect no matching page. This is literal text search, without AI answers.
4. Finish either quick check. Reload to verify the note and revision item persist. The item becomes due at the next local midnight. Open it to retry.
5. Choose **Open PDF** and select a text PDF up to 15 MB and 300 pages. Search for a phrase and follow the page link. Image scans need OCR, which is outside this pilot.

Sample notes and review dates use local browser storage shared by anyone using that browser profile. PDF text and PDF notes remain in memory until the tab reloads or another PDF replaces them. The guest desk does not sync to the private notebook. Server-side uploads, automated question generation and AI tutoring are still pending. Use non-sensitive test materials only.

## Run the development services

Install Docker Compose v2 and stable Rust with rustfmt and Clippy. From the project root run

    docker compose up -d --wait
    for script in schema fixtures fixtures check; do
      docker compose exec -T db psql -v ON_ERROR_STOP=1 -U postgres -d school < "db/$script.sql" || exit 1
    done
    cd api
    cargo test --locked
    cargo run --locked

Check http://127.0.0.1:8080/health. Expect 200 when the pages table and vector extension are available, otherwise 503. The API also serves an invite-only notebook. DATABASE_URL overrides the local development connection. The schema enforces ownership relationships, not read authorisation. Add authenticated access controls before serving learner data.

The database initialises the schema on first startup. The commands above repeat the migration and fixture load to check idempotence and test invalid references. RustFS runs locally on ports 9000 and 9001 for future uploads. Development credentials and unencrypted local connections are for loopback use only. Stop services with docker compose down from the repository root.

## Roadmap

The first increment covers the T01 pilot, T02 development setup and T03 data model with interactive previews of later study features. Work on T04 includes an invite-only notebook with per-learner isolation. Remaining steps include guardian controls, then T05 onboarding and T06 durable uploads. See the [planning checklist](docs/backlog.md) for all six phases.

## Private pilot notebook

After applying db/schema.sql and starting the API, run the following from api in another terminal using the same database configuration.

    cargo run --locked -- issue-key learner-001

Open http://127.0.0.1:3000/notebook to sign in, write a note, save it and sign out. Give the printed random key only to that learner over a private channel. The database stores its digest. Repeating the command for the same subject replaces the key and revokes all previous sessions. Verify identity before rotating keys. Use distinct, non-identifying subjects for different people. Sessions expire after eight hours. The guest desk remains separate.

Run python3 check.py only against a disposable development instance. It creates two test users and checks access isolation, rotation and logout. This is a local pilot. Before any public launch configure HTTPS and SCHOOL_SECURE_COOKIE=1, add rate limits, complete guardian and deletion controls and review storage configuration.
