"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { GENRES, LANGS, LANG_COOKIE, META, MOODS, OCCASIONS, SONG_LANGS, SONG_LANG_GROUPS, VOICES, label, t, type Lang } from "@/lib/i18n";
import type { SongRequest } from "@/lib/schema";
import { supabaseEnabled } from "@/lib/supabase/config";
import Login from "./Login";

type Song = {
  id: string; status: string; audioUrl?: string; demo?: boolean; paid?: boolean;
  /** Client-only: when polling began and how many times the song was not found. */
  startedAt?: number; misses?: number;
};

/** A song normally takes 1 to 3 minutes; after this, stop waiting and say so. */
const MAX_WAIT_MS = 8 * 60 * 1000;

const APP_VERSION = "3.01";

/** Remembers the chosen language for a year, so "/" opens it next time. */
const saveLang = (l: Lang) => {
  document.cookie = `${LANG_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
};

export default function SongMaker({ initialLang }: { initialLang: Lang }) {
  const [lang, setLang] = useState<Lang>(initialLang);
  const d = t(lang);
  const [form, setForm] = useState<SongRequest>({
    occasion: "birthday", recipient: "", sender: "", relationship: "",
    story: "", genre: "Pop", mood: "happy", songLang: initialLang, voice: "female",
  });
  const [lyrics, setLyrics] = useState("");
  const [writing, setWriting] = useState(false);
  const [error, setError] = useState("");
  const [song, setSong] = useState<Song | null>(null);
  const abort = useRef<AbortController | null>(null);
  const [user, setUser] = useState<string | null>(null);
  const onUser = useCallback((e: string | null) => setUser(e), []);
  const canUse = !supabaseEnabled || !!user;
  const errFor = (status: number) => status === 401 ? d.loginRequired : status === 429 ? d.dailyLimit : d.errGeneric;
  useEffect(() => saveLang(initialLang), [initialLang]);

  /** Switches language in place (typed text is kept) and updates the address bar to /id or /en. */
  function switchLang(l: Lang) {
    if (l === lang) return;
    setLang(l);
    saveLang(l);
    // Follow the display language only while the song language is still the other display language.
    setForm((f) => (f.songLang === lang ? { ...f, songLang: l } : f));
    history.replaceState(null, "", `/${l}${location.search}`);
    document.documentElement.lang = l;
    document.title = META[l].title;
  }
  const set = <K extends keyof SongRequest>(k: K, v: SongRequest[K]) => setForm((f) => ({ ...f, [k]: v }));

  async function writeLyrics() {
    if (!form.recipient.trim() || form.story.trim().length < 10) return setError(d.required);
    setError(""); setSong(null); setLyrics(""); setWriting(true);
    abort.current?.abort();
    const ac = (abort.current = new AbortController());
    try {
      const res = await fetch("/api/lyrics", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form), signal: ac.signal,
      });
      if (!res.ok || !res.body) { setError(errFor(res.status)); return; }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let text = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        text += dec.decode(value, { stream: true });
        setLyrics(text);
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") setError(d.errGeneric);
    } finally {
      setWriting(false);
    }
  }

  async function makeSong() {
    setError("");
    const res = await fetch("/api/songs", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ request: form, lyrics }),
    });
    if (!res.ok) return setError(errFor(res.status));
    const { id } = await res.json();
    setSong({ id, status: "queued" });
  }

  // Returning from the payment page: /?song=<id>
  useEffect(() => {
    const id = new URLSearchParams(location.search).get("song");
    if (id) fetch(`/api/songs/${id}`).then((r) => (r.ok ? r.json() : null)).then((s) => s && setSong(s));
  }, []);

  const [paying, setPaying] = useState(false);
  async function unlock() {
    if (!song) return;
    setPaying(true); setError("");
    const res = await fetch(`/api/songs/${song.id}/checkout`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currency: lang === "id" ? "IDR" : "USD", lang }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setPaying(false);
      const msg = data.error === "payments_not_configured" ? d.payNotReady : data.error === "payment_error" ? d.payFailed : errFor(res.status);
      return setError(msg);
    }
    if (data.url) { location.href = data.url; return; }
    setPaying(false);
    setSong({ ...song, status: "queued", paid: true, audioUrl: undefined });
  }

  useEffect(() => {
    if (!song || song.status === "ready" || song.status === "failed") return;
    // Keep polling through network blips; stop with a clear message if the song is lost or takes too long.
    const startedAt = song.startedAt ?? Date.now();
    const h = setTimeout(async () => {
      const res = await fetch(`/api/songs/${song.id}`).catch(() => null);
      if (res?.ok) {
        const next = await res.json();
        return setSong({ ...next, startedAt, misses: 0 });
      }
      const misses = (song.misses ?? 0) + (res?.status === 404 ? 1 : 0);
      if (misses >= 5 || Date.now() - startedAt > MAX_WAIT_MS) {
        setError(d.tooLong);
        return setSong({ ...song, status: "failed" });
      }
      setSong({ ...song, startedAt, misses });
    }, 3000);
    return () => clearTimeout(h);
  }, [song, d.tooLong]);

  const statusText = song && ({ queued: d.queued, generating: d.generating, ready: song.paid ? d.fullReady : d.ready, failed: d.failed } as Record<string, string>)[song.status];

  return (
    <>
      <header className="band hero">
        <div className="wrap">
          <div className="top">
            <span className="brand">♪ LaguKado <span className="ver">Ver. {APP_VERSION}</span></span>
            <div className="langs" role="group" aria-label={d.language}>
              {LANGS.map((l) => (
                <button key={l} lang={l} aria-pressed={lang === l} onClick={() => switchLang(l)}>{l.toUpperCase()}</button>
              ))}
            </div>
          </div>
          <h1>{d.tagline}</h1>
          <p>{d.intro}</p>
        </div>
      </header>

      <main className="band"><div className="wrap">
        {supabaseEnabled && <Login d={d} onUser={onUser} />}
        <section className="step">
          <h2><span className="num">1</span>{d.step1}</h2>
          <label>{d.occasion}</label>
          <div className="chips">
            {OCCASIONS.map((o) => (
              <button key={o.id} className="chip" aria-pressed={form.occasion === o.id} onClick={() => set("occasion", o.id)}>{label(o, lang)}</button>
            ))}
          </div>
          <div className="row">
            <div><label htmlFor="recipient">{d.recipient}</label><input id="recipient" value={form.recipient} maxLength={60} onChange={(e) => set("recipient", e.target.value)} /></div>
            <div><label htmlFor="sender">{d.sender}</label><input id="sender" value={form.sender} maxLength={60} onChange={(e) => set("sender", e.target.value)} /></div>
          </div>
          <label htmlFor="relationship">{d.relationship}</label>
          <input id="relationship" placeholder={d.relationshipPh} value={form.relationship} maxLength={120} onChange={(e) => set("relationship", e.target.value)} />
          <label htmlFor="story">{d.story}</label>
          <textarea id="story" placeholder={d.storyPh} value={form.story} maxLength={2000} onChange={(e) => set("story", e.target.value)} />
          <label>{d.genre}</label>
          <div className="chips">
            {GENRES.map((g) => (
              <button key={g.id} className="chip" aria-pressed={form.genre === g.id} onClick={() => set("genre", g.id)}>{label(g, lang)}</button>
            ))}
          </div>
          <label>{d.mood}</label>
          <div className="chips">
            {MOODS.map((m) => (
              <button key={m.id} className="chip" aria-pressed={form.mood === m.id} onClick={() => set("mood", m.id)}>{label(m, lang)}</button>
            ))}
          </div>
          <label>{d.voice}</label>
          <div className="chips">
            {VOICES.map((v) => (
              <button key={v.id} className="chip" aria-pressed={form.voice === v.id} onClick={() => set("voice", v.id)}>{label(v, lang)}</button>
            ))}
          </div>
          <div>
            <label htmlFor="songLang">{d.songLang}</label>
              <select id="songLang" value={form.songLang} onChange={(e) => set("songLang", e.target.value as SongRequest["songLang"])}>
                {SONG_LANG_GROUPS.map((g) => (
                  <optgroup key={g.id} label={label(g, lang)}>
                    {SONG_LANGS.filter((s) => s.group === g.id).map((s) => <option key={s.id} value={s.id}>{label(s, lang)}</option>)}
                  </optgroup>
                ))}
              </select>
          </div>
          <button className="btn" onClick={writeLyrics} disabled={writing || !canUse}>{writing ? d.writing : d.writeLyrics}</button>
          {error && <p className="err" role="alert">{error}</p>}
        </section>

        {(lyrics || writing) && (
          <section className="step">
            <h2><span className="num">2</span>{d.step2}</h2>
            <p className="note">{d.editHint}</p>
            <textarea className="lyrics" aria-label={d.step2} value={lyrics} onChange={(e) => setLyrics(e.target.value)} readOnly={writing} />
            <button className="btn" onClick={makeSong} disabled={writing || !!(song && song.status !== "ready" && song.status !== "failed")}>{d.makePreview}</button>
            <button className="btn alt" onClick={writeLyrics} disabled={writing}>{d.rewrite}</button>
          </section>
        )}

        {song && (
          <section className="step">
            <h2><span className="num">3</span>{d.step3}</h2>
            <p aria-live="polite">{statusText}</p>
            {error && <p className="err" role="alert">{error}</p>}
            {song.status === "ready" && song.audioUrl && (
              <>
                <audio controls src={song.audioUrl} />
                {song.demo && <p className="note">{d.demoNote}</p>}
                {song.paid
                  ? <a className="btn" href={song.audioUrl} download>{d.download}</a>
                  : <>
                    <button className="btn" onClick={unlock} disabled={paying}>{paying ? d.paying : d.unlock}</button>
                    {d.payNote && <p className="note">{d.payNote}</p>}
                  </>}
              </>
            )}
          </section>
        )}
      </div></main>
    </>
  );
}
