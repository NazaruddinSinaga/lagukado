"use client";

import { useEffect, useState } from "react";
import { browserClient } from "@/lib/supabase/browser";
import type { Dict, Lang } from "@/lib/i18n";

/** Email magic-link sign-in. Reports the signed-in email (or null) to the parent. */
export default function Login({ d, lang, onUser }: { d: Dict; lang: Lang; onUser: (email: string | null) => void }) {
  const [email, setEmail] = useState("");
  const [user, setUser] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    const sb = browserClient();
    sb.auth.getUser().then(({ data }) => { const e = data.user?.email ?? null; setUser(e); onUser(e); });
    const { data: sub } = sb.auth.onAuthStateChange((_ev, s) => { const e = s?.user?.email ?? null; setUser(e); onUser(e); });
    return () => sub.subscription.unsubscribe();
  }, [onUser]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    const { error } = await browserClient().auth.signInWithOtp({
      email, options: { emailRedirectTo: `${location.origin}/auth/callback?lang=${lang}` },
    });
    if (error) {
      // Show Supabase's reason (e.g. rate limit, wrong key) so problems can be diagnosed.
      console.error("signInWithOtp failed", error);
      setErr(`${d.errGeneric} (${error.status ?? ""} ${error.message})`);
    } else setSent(true);
  }

  if (user) {
    return (
      <p className="note">
        {d.loggedInAs} <strong>{user}</strong> ·{" "}
        <button className="link" onClick={() => browserClient().auth.signOut()}>{d.logout}</button>
      </p>
    );
  }
  return (
    <section className="step">
      <h2>{d.loginTitle}</h2>
      <p className="note">{d.loginHint}</p>
      {sent ? <p role="status">{d.linkSent}</p> : (
        <form onSubmit={send}>
          <label htmlFor="email">{d.email}</label>
          <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <button className="btn" type="submit">{d.sendLink}</button>
        </form>
      )}
      {err && <p className="err" role="alert">{err}</p>}
    </section>
  );
}
