# KG to PG education platform · Development backlog

**48 tasks · 144 subtasks · 6 phases**
Companion to the KG to PG education platform product plan. Unchecked items have not yet been verified in full. Dependencies and sequencing are proposed for development planning.

## Start here

Begin **T01** and **T02** together. Use the pilot examples to shape the data model in **T03**. Once access controls are ready, staging work can proceed alongside the student interface.

| Phase | Tasks | Release demonstration |
|---|---|---|
| 1. Student MVP | T01–T17 | A learner uploads a chapter, checks a cited answer, practises and returns for scheduled revision. |
| 2. Tools and workspace | T18–T25 | A visitor solves a problem without signing in and can choose to save the result. |
| 3. Curriculum and exams | T26–T32 | A learner follows a syllabus, takes a timed mock exam and revises a weak topic. |
| 4. Children and interactive learning | T33–T36 | A child completes a guided activity with guardian controls enabled. |
| 5. Classrooms and collaboration | T37–T41 | A teacher assigns and reviews work, and an authorised family member sees the result. |
| 6. Advanced study and subscriptions | T42–T48 | A postgraduate learner organises sources, writes a report and resumes on another device. |

## Suggested MVP work order

| Work package | Tasks | Outcome |
|---|---|---|
| Foundations | T01–T05 | Two private learner accounts and a responsive workspace |
| Document processing | T06–T08 | A searchable chapter with stable page links |
| Guided study | T09–T13 | Cited answers, notes, flashcards, practice and mistake review |
| Return visit | T14–T15 | A dashboard that opens the next scheduled activity |
| Operations and pilot | T16–T17 | Start T16 after T04. Run T17 after the dashboard and staging are ready. |

**Tracking convention.** Use each task heading as a ticket title. Direct dependencies identify the tasks to finish first. Subtask IDs remain stable when copied into an issue tracker. Mark a task complete when all three boxes are checked, the acceptance check passes and relevant tests are recorded. Phase numbers indicate release order. Tasks within a phase can run in parallel when their dependencies allow.

**Scope.** The MVP serves Class 6 through postgraduate learners using their own PDFs. The dedicated younger-child experience starts in Phase 4. Public tools, formal assessments, social features and paid plans are outside the MVP.

## Phase 1 · Student MVP

### T01 · Define the pilot

**Depends on** — None

- [x] T01.1 Select a Class 6 lesson and a postgraduate chapter with permission to use them.
- [x] T01.2 Prepare answer keys with page references and deliberately unanswerable questions.
- [x] T01.3 Sketch upload, explanation, quiz and next-day review on phone and desktop.

**Acceptance check** — Both examples have a complete walkthrough and expected results.

### T02 · Set up development

**Depends on** — None

- [x] T02.1 Create a Next.js and TypeScript frontend and a Rust Axum API.
- [ ] T02.2 Start PostgreSQL with pgvector and S3-compatible storage in Docker Compose.
- [ ] T02.3 Automate migrations, linting, tests and builds in CI.

**Acceptance check** — A fresh checkout starts locally and passes a database health check.

### T03 · Model accounts and content

**Depends on** — T01, T02

- [x] T03.1 Define users, learner profiles, workspaces, documents, pages and topics.
- [x] T03.2 Add ownership constraints, migrations and indexes.
- [x] T03.3 Seed two separate learners and fixtures for both levels.

**Acceptance check** — Fixtures load twice without duplicates and orphan pages are rejected.

### T04 · Protect student workspaces

**Depends on** — T03

- [ ] T04.1 Implement sign-in, sign-out, account recovery and session expiry.
- [ ] T04.2 Check workspace permissions on API calls, file downloads and worker jobs.
- [ ] T04.3 Define age-appropriate onboarding, guardian approval where needed and deletion controls.

**Acceptance check** — A second learner cannot read or modify the first learner’s data even with a direct link.

### T05 · Build onboarding and navigation

**Depends on** — T01, T04

- [ ] T05.1 Capture level, preferred language and learning goals.
- [ ] T05.2 Build responsive Home, Library, Tutor, Workspace, Practice and Planner views.
- [ ] T05.3 Add keyboard navigation, loading states, errors and resume links.

**Acceptance check** — A returning student reaches their own library on phone and desktop.

### T06 · Accept PDF uploads

**Depends on** — T05

- [ ] T06.1 Validate type and size and handle corrupt or locked files.
- [ ] T06.2 Store originals privately and queue extraction with a unique job ID.
- [ ] T06.3 Show progress, failure reasons, cancellation and retry.

**Acceptance check** — A valid upload survives refresh and a retry produces a single document.

### T07 · Extract pages and chapters

**Depends on** — T06

- [ ] T07.1 Extract text with stable page numbers and flag scans or missing text.
- [ ] T07.2 Suggest chapter boundaries and let learners correct them.
- [ ] T07.3 Open a chapter alongside its original pages.

**Acceptance check** — Editing a boundary updates the selected text while preserving page links.

### T08 · Index and remove study material

**Depends on** — T07

- [ ] T08.1 Split passages by chapter and retain page ranges.
- [ ] T08.2 Store embeddings and filter searches by owner, document and chapter.
- [ ] T08.3 Delete files, text, vectors and derived caches and cancel pending jobs on removal.

**Acceptance check** — A deleted passage stays absent after a queued job retries.

### T09 · Build the cited tutor

**Depends on** — T08

- [ ] T09.1 Connect an OpenAI-compatible gateway with timeouts and usage tracking.
- [ ] T09.2 Retrieve passages and generate level-appropriate answers, hints and simple explanations.
- [ ] T09.3 Validate citations, open source pages and acknowledge unsupported questions.

**Acceptance check** — A reviewer verifies the cited page supports each pilot answer and missing information is flagged.

### T10 · Create editable notes

**Depends on** — T07, T09

- [ ] T10.1 Generate chapter summaries, key formulas and examples with sources.
- [ ] T10.2 Support manual edits, autosave and recovery of unfinished drafts.
- [ ] T10.3 Keep generated revisions separate from student edits.

**Acceptance check** — Regeneration leaves the edited draft intact after reload.

### T11 · Create flashcards

**Depends on** — T10

- [ ] T11.1 Generate question and answer pairs from selected notes.
- [ ] T11.2 Allow editing, removal and manual card creation.
- [ ] T11.3 Save recall ratings and next review dates.

**Acceptance check** — An edited card appears in the correct deck when due.

### T12 · Deliver practice quizzes

**Depends on** — T09

- [ ] T12.1 Generate single-answer questions with explanations, topic IDs and citations.
- [ ] T12.2 Check for missing options, ambiguous keys and invalid references.
- [ ] T12.3 Save attempts and calculate scores on the server.

**Acceptance check** — A known answer set receives its expected score and explanations survive reload.

### T13 · Build the mistake bank

**Depends on** — T12

- [ ] T13.1 Record missed concepts and link each to its textbook page.
- [ ] T13.2 Show incorrect answers and reasoning by topic.
- [ ] T13.3 Offer a fresh question and retain previous attempts.

**Acceptance check** — A correct retry changes the current result without erasing the first attempt.

### T14 · Schedule revision

**Depends on** — T11, T13

- [ ] T14.1 Combine due cards and weak concepts into dated tasks.
- [ ] T14.2 Support rescheduling, completion and local time zones.
- [ ] T14.3 Link tasks directly to the deck or retry question.

**Acceptance check** — A simulated next-day visit shows each due task once and opens the right activity.

### T15 · Complete the home dashboard

**Depends on** — T14

- [ ] T15.1 List due work, chapter progress and recent notes.
- [ ] T15.2 Add a daily study goal and record active study time.
- [ ] T15.3 Show quiz results and repeat mistakes without double-counting retries.

**Acceptance check** — Dashboard totals match the seeded activity history.

### T16 · Prepare staging and operations

**Depends on** — T02, T04

- [ ] T16.1 Deploy the web app, API and worker with environment-specific secrets.
- [ ] T16.2 Track latency, failed jobs and AI spend without logging private text.
- [ ] T16.3 Exercise database and object restoration and deployment rollback.

**Acceptance check** — A staging restore recovers a sample document with correct ownership.

### T17 · Run the MVP pilot

**Depends on** — T15, T16

- [ ] T17.1 Test both learner journeys including invalid uploads, source removal and cross-account access.
- [ ] T17.2 Measure citation accuracy, quiz completion, repeat mistakes, return for revision and cost per completed session.
- [ ] T17.3 Record observed failures, owners and a release decision.

**Acceptance check** — Both pilot journeys pass end to end and unresolved release blockers are documented before rollout.

## Phase 2 · Tools and workspace

### T18 · Publish a public tool directory

**Depends on** — T05

- [ ] T18.1 Create searchable category and tool pages with examples.
- [ ] T18.2 Run guest calculations without creating a profile.
- [ ] T18.3 Offer explicit save after sign-in and handle abandoned sessions.

**Acceptance check** — A guest can calculate privately and save only the selected result.

### T19 · Build everyday calculators

**Depends on** — T18

- [ ] T19.1 Implement percentage, fractions, unit conversion and scientific functions.
- [ ] T19.2 Add GPA, CGPA and attendance calculators with editable rules.
- [ ] T19.3 Test rounding, invalid units and empty denominators.

**Acceptance check** — Reference cases match hand calculations and invalid inputs explain the problem.

### T20 · Build advanced maths tools

**Depends on** — T19

- [ ] T20.1 Plot graphs and interactive geometry with labelled axes.
- [ ] T20.2 Add equation, matrix, trigonometry and calculus tools.
- [ ] T20.3 Add statistics and reproducible probability simulations.

**Acceptance check** — Known solutions pass and undefined values appear as gaps or warnings.

### T21 · Process files and speech

**Depends on** — T07, T18

- [ ] T21.1 Implement PDF merge and split with page preview.
- [ ] T21.2 Convert printed images, handwriting and scans to editable text.
- [ ] T21.3 Add speech input, read-aloud and temporary file cleanup.

**Acceptance check** — A scanned page can be corrected and read aloud, and temporary uploads expire.

### T22 · Expand the editor

**Depends on** — T10, T21

- [ ] T22.1 Add Tiptap, Markdown, KaTeX equations, handwriting and an Excalidraw whiteboard.
- [ ] T22.2 Add PDF annotations, version history and consent-based audio transcription.
- [ ] T22.3 Export PDF, DOCX and Markdown and preview unsupported formatting.

**Acceptance check** — A student restores an earlier version and opens all three exports.

### T23 · Create presentation and writing tools

**Depends on** — T22

- [ ] T23.1 Turn notes into slides, mind maps and flowcharts.
- [ ] T23.2 Add dictionary, translation, grammar, word count and essay feedback.
- [ ] T23.3 Offer vocabulary, pronunciation, comprehension, speech and typing practice.

**Acceptance check** — A student reviews suggested edits before applying them and exports a presentation.

### T24 · Build a coding playground

**Depends on** — T18

- [ ] T24.1 Provision isolated, disposable runtimes with resource limits and disabled network access.
- [ ] T24.2 Add code editing, compilation, SQL exercises, explanations and debugging feedback.
- [ ] T24.3 Create coding challenges, algorithm and data structure views, Git exercises and database diagrams.

**Acceptance check** — A timed-out job stops and a new session has no previous learner files.

### T25 · Extend study planning

**Depends on** — T15

- [ ] T25.1 Add calendar, weekly timetable, homework reminders and exam countdown.
- [ ] T25.2 Track grades, attendance, habits and subject time.
- [ ] T25.3 Add a focus timer with breaks and opt-in alerts.

**Acceptance check** — A rescheduled assignment updates the calendar and cancels its old reminder.

## Phase 3 · Curriculum and exams

### T26 · Create the curriculum catalogue

**Depends on** — T03, T05

- [ ] T26.1 Model countries, boards, classes, universities, programmes, semesters and languages.
- [ ] T26.2 Map shared topics to school, degree, competitive exam and skill paths.
- [ ] T26.3 Add syllabus versioning and publish controls.

**Acceptance check** — One topic appears in two syllabuses with independent progress.

### T27 · Publish the learning hub

**Depends on** — T26, T10

- [ ] T27.1 Build chapter pages for textbooks, audio, animations and videos.
- [ ] T27.2 Add worked examples, formula sheets, past papers, revision notes and concept maps.
- [ ] T27.3 Support highlights, bookmarks and permitted offline downloads.

**Acceptance check** — A learner resumes at a bookmark and restricted downloads stay unavailable.

### T28 · Build the question bank

**Depends on** — T27, T12

- [ ] T28.1 Add multiple-select, blanks, true or false, matching and numerical questions.
- [ ] T28.2 Support short and long answers, diagrams, code, audio and handwriting.
- [ ] T28.3 Attach marking rules, difficulty, syllabus tags and review status.

**Acceptance check** — Each question type can be authored, previewed, answered and reopened.

### T29 · Deliver mock examinations

**Depends on** — T28

- [ ] T29.1 Assemble custom papers and reusable exam templates.
- [ ] T29.2 Add server timing, autosave, reconnect, negative marking and configurable tutor access.
- [ ] T29.3 Score objective items and queue subjective answers for human review.

**Acceptance check** — A timed attempt submits once and provisional feedback stays separate from official marks.

### T30 · Personalise revision

**Depends on** — T29, T25, T13

- [ ] T30.1 Build a prerequisite map with mastered, missing and weak topics.
- [ ] T30.2 Adapt question difficulty and spaced review from attempt history.
- [ ] T30.3 Create an exam rescue timetable and explain readiness estimates.

**Acceptance check** — Changing the exam date recalculates a plan within available study hours.

### T31 · Extend tutor modes

**Depends on** — T09, T21, T26

- [ ] T31.1 Add voice, image and regional-language input with five explanation depths.
- [ ] T31.2 Add guided revision, quiz, examination, debate, interview and answer checking modes.
- [ ] T31.3 Implement teach-back, oral viva and a learner-editable study profile.

**Acceptance check** — A learner corrects a preference and receives a revised explanation in the chosen language.

### T32 · Convert uploads into courses

**Depends on** — T27, T28, T31

- [ ] T32.1 Accept documents, images, audio and PDFs through a shared import flow.
- [ ] T32.2 Propose editable lessons, prerequisite order, quizzes and review activities.
- [ ] T32.3 Link each activity back to source pages or timestamps.

**Acceptance check** — A learner approves a draft course and can trace a question back to its source.

## Phase 4 · Children and interactive learning

### T33 · Build guardian controls

**Depends on** — T04, T05

- [ ] T33.1 Verify guardian links and provide revocation.
- [ ] T33.2 Set screen-time limits, approved activities and private defaults.
- [ ] T33.3 Build a spoken, large-control interface for KG through Class 5.

**Acceptance check** — An unapproved account cannot change limits or access the child profile.

### T34 · Create early learning activities

**Depends on** — T33, T27

- [ ] T34.1 Build letter tracing, phonics, rhymes and illustrated read-along stories.
- [ ] T34.2 Add counting, shapes, colours, animals and maths puzzles.
- [ ] T34.3 Create memory, drawing, colouring and drag-and-drop games with accessible alternatives.

**Acceptance check** — A child can complete a literacy and numeracy activity with spoken instructions.

### T35 · Launch interactive science labs

**Depends on** — T27, T20

- [ ] T35.1 Prototype a motion simulation with editable variables, units and reset.
- [ ] T35.2 Add periodic table, molecular viewer, equation balancing and circuit models.
- [ ] T35.3 Build 3D anatomy and solar system views with text alternatives.

**Acceptance check** — Subject reviewers verify example results and each lab resets cleanly.

### T36 · Add optional rewards

**Depends on** — T34, T15

- [ ] T36.1 Create a companion, stickers, avatars, badges and mastery levels.
- [ ] T36.2 Add experience points, challenges, games and certificates.
- [ ] T36.3 Allow streak breaks and opt-in competitions with child privacy controls.

**Acceptance check** — Disabling rewards leaves learning materials and progress available.

## Phase 5 · Classrooms and collaboration

### T37 · Create classrooms and roles

**Depends on** — T04, T33

- [ ] T37.1 Define teacher, student, guardian, moderator and administrator permissions.
- [ ] T37.2 Implement invitations, class membership, removals and approved groups.
- [ ] T37.3 Test separation between classes and institutions.

**Acceptance check** — A removed member loses access to class material and live sessions.

### T38 · Deliver the teacher workspace

**Depends on** — T37, T29

- [ ] T38.1 Create lesson plans, worksheets, materials, assignments and exam distribution.
- [ ] T38.2 Collect work, review provisional marks and publish feedback.
- [ ] T38.3 Track attendance, flag support needs and export report cards.

**Acceptance check** — A teacher reviews a handwritten response and publishes only the approved mark.

### T39 · Deliver the family dashboard

**Depends on** — T38, T33

- [ ] T39.1 Support multiple linked child profiles and independent controls.
- [ ] T39.2 Show study time, results, weak topics and assignment completion.
- [ ] T39.3 Send optional weekly summaries and allow teacher contact.

**Acceptance check** — Switching profiles never mixes reports and revoked links stop future summaries.

### T40 · Enable shared study sessions

**Depends on** — T37, T22

- [ ] T40.1 Sync collaborative notes, whiteboards and flashcards with Yjs and WebSockets.
- [ ] T40.2 Add LiveKit rooms and permission-based screen sharing.
- [ ] T40.3 Support group assignments, reconnection and host moderation.

**Acceptance check** — Two learners reconnect with consistent edits and an uninvited user cannot join.

### T41 · Moderate learning communities

**Depends on** — T37, T36

- [ ] T41.1 Create subject forums, doubt discussions, peer answers and teacher Q&A.
- [ ] T41.2 Add study groups, peer challenges and optional leaderboards.
- [ ] T41.3 Provide reporting, blocking, moderator review and approved-only child communication.

**Acceptance check** — A report reaches a moderator and a child cannot be contacted outside approved groups.

## Phase 6 · Advanced study and subscriptions

### T42 · Build the research library

**Depends on** — T22, T31

- [ ] T42.1 Add paper discovery, imports and multi-paper questions with source links.
- [ ] T42.2 Organise literature reviews and label possible research gaps for verification.
- [ ] T42.3 Verify metadata and export BibTeX, APA, MLA and IEEE citations.

**Acceptance check** — A reviewer traces claims to papers and missing citation fields remain visible.

### T43 · Support dissertations and analysis

**Depends on** — T42, T20

- [ ] T43.1 Build a LaTeX thesis editor with references and version history.
- [ ] T43.2 Import datasets, compute statistics and create labelled charts.
- [ ] T43.3 Export reports with bibliography and reproducible analysis settings.

**Acceptance check** — A test dissertation renders with working citations and a verified chart.

### T44 · Manage academic projects

**Depends on** — T40, T42

- [ ] T44.1 Add project ideas, team formation, task owners and timelines.
- [ ] T44.2 Connect selected GitHub repositories and shared documentation.
- [ ] T44.3 Provide report templates, presentation practice and viva rehearsals.

**Acceptance check** — A team completes a milestone and revoking GitHub access stops synchronisation.

### T45 · Create career preparation tools

**Depends on** — T31, T24

- [ ] T45.1 Build a learning passport, portfolio, résumé and cover letter editor.
- [ ] T45.2 Offer aptitude tests, skill assessments, coding interviews and mock interviews.
- [ ] T45.3 Match interests to careers, internships and scholarships with dated source links.

**Acceptance check** — A learner exports a portfolio containing only selected achievements.

### T46 · Validate subscriptions

**Depends on** — T17, T38, T39

- [ ] T46.1 Compare AI, storage, transcription and support costs with proposed prices.
- [ ] T46.2 Define plan entitlements, quotas, family seats and institutional licences.
- [ ] T46.3 Test billing, renewal, cancellation and downgrade in a sandbox.

**Acceptance check** — Duplicate events never grant extra seats and cancellation preserves access to personal work.

### T47 · Onboard institutions

**Depends on** — T37, T46

- [ ] T47.1 Configure organisation administration and enrolment imports.
- [ ] T47.2 Map school or college identifiers to local roles and classes.
- [ ] T47.3 Test bulk reporting, offboarding and tenant separation.

**Acceptance check** — Two institutions using the same class name see only their own records.

### T48 · Build the Flutter companion

**Depends on** — T15, T42

- [ ] T48.1 Implement sign-in, document access, study sessions and planner views.
- [ ] T48.2 Sync bookmarks, draft notes and quiz progress across devices.
- [ ] T48.3 Handle offline edits, conflicting updates and logout cleanup.

**Acceptance check** — A learner starts on web and resumes on mobile without losing work.

## Commercial assumptions for T46

Treat these as monthly prices to test in India. Confirm costs and demand before publishing limits.

| Plan | Proposed price | Entitlement to test |
|---|---:|---|
| Free | ₹0 | Basic learning, public tools and limited AI |
| Student Plus | ₹99 | Advanced notes, quizzes and increased AI usage |
| Student Pro | ₹249 | Research tools, voice tutor and advanced AI |
| Family | ₹399 | Up to four student profiles |
| Teacher | ₹299 | Classroom management and content creation |
| Institution | Custom | Administration and integrations |
