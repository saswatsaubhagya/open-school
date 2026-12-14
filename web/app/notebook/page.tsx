"use client";
import { useEffect, useState } from "react";
import { GraduationCap } from "lucide-react";

async function call(path: string, method = "GET", body?: string) {
  return fetch("/api/" + path, {
    method,
    body,
    cache: "no-store",
    headers: { "X-Study-Desk": "1" },
  });
}
export default function Notebook() {
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(true);
  const [status, setStatus] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    call("notebook")
      .then(async (res) => {
        const value = res.ok ? await res.text() : null;
        if (controller.signal.aborted) return;
        setNote(value);
        if (!res.ok && res.status !== 401)
          setStatus("Notebook unavailable. Check the API connection.");
      })
      .catch(() => setStatus("Unable to connect."))
      .finally(() => setBusy(false));
    const reset = () => location.reload();
    const channel = new BroadcastChannel("school-auth");
    channel.onmessage = reset;
    function restore(e: PageTransitionEvent) {
      if (e.persisted) reset();
    }
    window.addEventListener("pageshow", restore);
    return () => {
      controller.abort();
      channel.close();
      window.removeEventListener("pageshow", restore);
    };
  }, []);
  async function submit(action: "login" | "logout" | "save", value?: string) {
    setBusy(true);
    setStatus("");
    try {
      const res =
        action === "save"
          ? await call("notebook", "PUT", value)
          : await call(action, "POST", value);
      if (res.status === 401) {
        setNote(null);
        setStatus(
          action === "login"
            ? "Invalid access key."
            : "Session expired. Sign in again.",
        );
        return;
      }
      if (!res.ok) throw Error();
      if (action === "save") {
        setStatus("Saved to your private notebook.");
        return;
      }
      const channel = new BroadcastChannel("school-auth");
      channel.postMessage("changed");
      channel.close();
      location.reload();
    } catch {
      setStatus("Request failed. Check the API connection and retry.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main>
      <header>
        <strong>
          <GraduationCap />
          Open School
        </strong>
        <a href="/">Guest desk</a>
      </header>
      <article className="private">
        <div className="eyebrow">Invite-only pilot</div>
        <h1>Private notebook</h1>
        {note === null ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void submit(
                "login",
                String(new FormData(e.currentTarget).get("key")).trim(),
              );
            }}
          >
            <p>
              Use the access key from your administrator. Guest notes stay in
              this browser.
            </p>
            <input
              name="key"
              aria-label="Access key"
              type="password"
              autoComplete="current-password"
              required
              placeholder="Access key"
            />
            <button disabled={busy} className="primary">
              Sign in
            </button>
          </form>
        ) : (
          <>
            <p>Save before leaving. Sessions last eight hours.</p>
            <textarea
              disabled={busy}
              maxLength={16000}
              aria-label="Private notes"
              value={note}
              onChange={(e) => {
                setNote(e.target.value);
                setStatus("Unsaved changes");
              }}
            />
            <div className="row">
              <button
                className="primary"
                disabled={busy}
                onClick={() => submit("save", note)}
              >
                Save notes
              </button>
              <button disabled={busy} onClick={() => submit("logout")}>
                Sign out
              </button>
            </div>
          </>
        )}
        <p role="status">{busy ? "Connecting…" : status}</p>
      </article>
    </main>
  );
}
