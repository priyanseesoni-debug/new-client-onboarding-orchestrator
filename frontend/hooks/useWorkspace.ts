import { useState, useEffect, useReducer } from "react";
import { storage } from "../services/storage";
import { run, seed } from "../services/engine";
import type { DB, Audit, Client } from "../types";
export const path = (a: Audit) =>
  a.reports.length && a.status !== "Running"
    ? "/reports/" + a.id
    : "/audits/" + a.id + "/" + (a.tasks.length ? "execution" : "plan");
let session: DB | undefined;
export function useWorkspace() {
  const [db, set] = useState<DB>(),
    [url, setUrl] = useState(""),
    [toast, tell] = useState("");
  const [, force] = useReducer((x) => x + 1, 0);
  function save(msg = "") {
    if (!session) return;
    try {
      storage.write(session);
      if (msg) tell(msg);
    } catch {
      tell("Storage unavailable or full. Changes are in memory only.");
    }
    force();
  }
  function go(u: string) {
    history.pushState(null, "", u);
    setUrl(u);
    window.scrollTo(0, 0);
  }
  function fresh(c?: Client) {
    if (!session) return;
    if (session.draft && !confirm("Replace saved draft?")) return;
    session.draft = c ? { ...c } : undefined;
    session.step = 0;
    save();
    go("/audits/new");
  }
  function reset() {
    if (confirm("Replace all local data with fictional examples?")) {
      session = seed();
      set(session);
      save("Demo reset");
      go("/dashboard");
    }
  }
  useEffect(() => {
    const sync = () => setUrl(location.pathname);
    sync();
    window.addEventListener("popstate", sync);
    if (!session) {
      try {
        session = storage.read();
      } catch {
        session = seed();
        tell("Could not read local data. Restored examples.");
      }
    }
    set(session);
    save();
    for (const a of session.audits)
      if (a.status === "Running") void run(a, save);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => tell(""), 3500);
      return () => clearTimeout(t);
    }
  }, [toast]);
  return { db: db as DB, url, save, go, fresh, reset, toast };
}
export type Workspace = ReturnType<typeof useWorkspace>;
