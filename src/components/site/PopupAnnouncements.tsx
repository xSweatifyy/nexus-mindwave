import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { useLocation } from "@tanstack/react-router";
import { db, type PopupAnnouncement } from "@/lib/firebase";

const STORAGE_KEY = "mw_popups_seen";

function getSeen(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    return new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]"));
  } catch {
    return new Set();
  }
}

function markSeen(id: string) {
  const s = getSeen();
  s.add(id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...s]));
}

export function PopupAnnouncements() {
  const location = useLocation();
  const [popups, setPopups] = useState<PopupAnnouncement[]>([]);
  const [seenVersion, setSeenVersion] = useState(0);

  useEffect(() => {
    const q = query(collection(db, "popups"), where("active", "==", true));
    const unsub = onSnapshot(
      q,
      (snap) => setPopups(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PopupAnnouncement, "id">) }))),
      () => setPopups([]),
    );
    return () => unsub();
  }, []);

  const seen = getSeen();
  const pending = popups.filter((p) => !seen.has(p.id));
  void seenVersion;

  const onPublic = !location.pathname.startsWith("/admin") && !location.pathname.startsWith("/login");
  if (!onPublic) return null;
  if (pending.length === 0) return null;
  const current = pending[0];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
      <div className="max-w-lg w-full glass-strong rounded-2xl p-8 glow-purple animate-fade-up">
        <h2 className="font-display text-2xl mb-3 text-gradient">{current.title}</h2>
        {current.imageUrl && (
          <img src={current.imageUrl} alt="" className="w-full rounded-xl mb-4 object-cover max-h-72" />
        )}
        {current.body && <p className="text-sm text-foreground/85 whitespace-pre-wrap mb-4">{current.body}</p>}
        {current.linkUrl && (
          <a href={current.linkUrl} target="_blank" rel="noopener noreferrer" className="inline-block mb-4 text-sm text-[var(--neon-cyan)] underline">
            {current.linkLabel || current.linkUrl}
          </a>
        )}
        <button
          onClick={() => { markSeen(current.id); setSeenVersion((v) => v + 1); }}
          className="w-full px-5 py-3 rounded-xl bg-[var(--gradient-hero)] font-semibold text-primary-foreground glow-blue hover:scale-[1.02] transition"
        >
          Přečteno
        </button>
      </div>
    </div>
  );
}
