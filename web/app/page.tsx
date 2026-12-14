"use client";
import { useEffect, useState } from "react";
import {
  BookOpen,
  BookMarked,
  ArrowRight,
  ArrowLeft,
  Check,
  NotebookPen,
  CalendarDays,
  GraduationCap,
  FileUp,
  Search,
  X,
} from "lucide-react";
import { samples, matches, tomorrow, type Lesson } from "./study";
import { readPDF } from "./pdf";

type Progress = Record<string, { note?: string; due?: number }>;
export default function Desk() {
  const [lesson, setLesson] = useState(samples[0]);
  const [pdf, setPdf] = useState<Lesson>();
  const [page, setPage] = useState(0);
  const [query, search] = useState("");
  const [answer, choose] = useState<number>();
  const [testing, test] = useState(false);
  const [status, message] = useState("");
  const [busy, loading] = useState(false);
  const [progress, update] = useState<Progress>({});
  const [warning, warn] = useState("");
  const [now, clock] = useState(0);
  useEffect(() => {
    try {
      update(JSON.parse(localStorage.getItem("school-v1") || "{}") || {});
    } catch {
      warn("Saved notes are unavailable.");
    }
    clock(Date.now());
    const timer = setInterval(() => clock(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  const { id, title, level, quiz, pages } = lesson;
  const current = progress[id] || {};
  function save(change: Progress[string]) {
    const next = { ...progress, [id]: { ...current, ...change } };
    update(next);
    if (id === "pdf") return;
    try {
      localStorage.setItem(
        "school-v1",
        JSON.stringify({ fractions: next.fractions, bayes: next.bayes }),
      );
    } catch {
      warn("Storage unavailable. Changes last only in this tab.");
    }
  }
  function open(item: Lesson, practice = false) {
    setLesson(item);
    setPage(0);
    search("");
    choose(undefined);
    test(practice);
  }
  async function upload(file: File) {
    loading(true);
    message("");
    try {
      const item = await readPDF(file);
      setPdf(item);
      update((prev) => ({ ...prev, pdf: {} }));
      open(item);
    } catch (e) {
      message(
        e instanceof Error && /^(Choose|No readable)/.test(e.message)
          ? e.message
          : "Could not open this PDF. Check that it is valid and unlocked.",
      );
    } finally {
      loading(false);
    }
  }
  return (
    <main>
      <header>
        <strong>
          <GraduationCap size={30} />
          Open School
        </strong>
        <a href="/notebook">Private notebook</a>
      </header>
      <div className="grid">
        <aside>
          <h2>
            <BookMarked />
            My library
          </h2>
          {[...samples, ...(pdf ? [pdf] : [])].map((item) => (
            <button
              key={item.id}
              aria-pressed={item === lesson}
              onClick={() => open(item)}
            >
              <small>{item.level}</small>
              {item.title}
            </button>
          ))}
          <label className="upload">
            <FileUp />
            {busy ? "Reading…" : "Open PDF"}
            <input
              type="file"
              accept="application/pdf"
              disabled={busy}
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) void upload(file);
              }}
            />
          </label>
          <small>
            PDFs stay in this tab. Opening a new file replaces the last PDF and
            its notes.
          </small>
          {status && <p role="alert">{status}</p>}
          <h2>
            <CalendarDays />
            Revision
          </h2>
          {samples.every((l) => !progress[l.id]?.due) && (
            <small>Finish a quick check to schedule your first review.</small>
          )}
          {samples.map((l) => {
            const due = progress[l.id]?.due;
            return due ? (
              <button key={l.id} onClick={() => open(l, true)}>
                <small>
                  {due <= now ? "Due now" : new Date(due).toLocaleDateString()}
                </small>
                {l.title}
              </button>
            ) : null;
          })}
        </aside>
        <article>
          <div className="eyebrow">{level}</div>
          <h1>{title}</h1>
          {testing && quiz ? (
            <section>
              <div className="row">
                <b>Quick check</b>
                <button aria-label="Back to lesson" onClick={() => test(false)}>
                  <X />
                </button>
              </div>
              <p>{quiz.prompt}</p>
              {quiz.answers.map((a, i) => (
                <button
                  className="choice"
                  disabled={answer !== undefined}
                  aria-pressed={answer === i}
                  key={a}
                  onClick={() => {
                    choose(i);
                    save({ due: tomorrow(new Date()) });
                  }}
                >
                  {a}
                </button>
              ))}
              {answer !== undefined && (
                <div role="status">
                  <p>
                    <b>
                      {answer === quiz.correct
                        ? "Correct!"
                        : "Try again after reviewing the rule."}
                    </b>{" "}
                    {quiz.why}
                  </p>
                  <button
                    onClick={() => {
                      test(false);
                      setPage(1);
                    }}
                  >
                    <BookOpen />
                    Review page 2
                  </button>
                  <p>Next review scheduled for tomorrow.</p>
                </div>
              )}
            </section>
          ) : (
            <>
              <div className="search">
                <Search />
                <input
                  aria-label="Search pages"
                  placeholder="Find a word in this lesson"
                  value={query}
                  onChange={(e) => search(e.target.value)}
                />
                {query && (
                  <button aria-label="Clear search" onClick={() => search("")}>
                    <X />
                  </button>
                )}
              </div>
              {query.trim() && (
                <div className="results">
                  {matches(pages, query).map((i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setPage(i);
                        search("");
                      }}
                    >
                      Page {i + 1}
                    </button>
                  ))}
                  {!matches(pages, query).length &&
                    "No matching page in this lesson."}
                </div>
              )}
              {id === "fractions" && (
                <figure aria-label="One half equals two quarters and three sixths">
                  {[1, 2, 3].map((n) => (
                    <div key={n}>
                      <b>
                        {n}/{2 * n}
                      </b>
                      {Array.from({ length: 2 * n }, (_, i) => (
                        <i key={i} className={i < n ? "fill" : ""} />
                      ))}
                    </div>
                  ))}
                </figure>
              )}
              <p className="body">
                {pages[page] || "No extractable text on this page."}
              </p>
              <div className="row">
                <button
                  aria-label="Previous page"
                  disabled={!page}
                  onClick={() => setPage(page - 1)}
                >
                  <ArrowLeft />
                </button>
                Page {page + 1} of {pages.length}
                {page + 1 < pages.length ? (
                  <button className="primary" onClick={() => setPage(page + 1)}>
                    Next <ArrowRight />
                  </button>
                ) : quiz ? (
                  <button
                    className="primary"
                    onClick={() => {
                      test(true);
                      choose(undefined);
                    }}
                  >
                    Quick check <ArrowRight />
                  </button>
                ) : (
                  <span />
                )}
              </div>
            </>
          )}
        </article>
        <section className="notes">
          <h2>
            <NotebookPen />
            My notes
          </h2>
          <textarea
            aria-label="My notes"
            placeholder="Write a key idea or a question…"
            value={current.note || ""}
            onChange={(e) => save({ note: e.target.value })}
          />
          <small>
            <Check size={15} />
            {warning ||
              (pdf === lesson ? "This tab only" : "Saved in this browser")}
          </small>
          {quiz && !testing && (
            <button
              onClick={() => {
                choose(undefined);
                test(true);
              }}
            >
              Practise now <ArrowRight />
            </button>
          )}
        </section>
      </div>
    </main>
  );
}
