"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data, error }) => {
      if (error) setError(error.message);
      setUser(data.user);
      setLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  async function signIn() {
    setBusy(true);
    setError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) {
      setError(error.message);
      setBusy(false);
    }
  }

  async function signOut() {
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();
    if (error) setError(error.message);
    setBusy(false);
  }

  return (
    <main className="shell">
      <section className="panel">
        <span className="eyebrow">RPG PLATFORM · AMBIENTE DE TESTE</span>
        <h1>Autenticação</h1>
        <p className="intro">Vamos validar a entrada com Google e a criação do perfil no Supabase.</p>

        {loading ? <p className="status">Verificando sessão...</p> : user ? (
          <div className="account">
            <div className="avatar">{(user.user_metadata.full_name ?? user.email ?? "U").slice(0, 1).toUpperCase()}</div>
            <div>
              <strong>Login realizado</strong>
              <p>{user.user_metadata.full_name ?? "Conta Google"}</p>
              <p className="muted">{user.email}</p>
              <p className="success">Sessão autenticada pelo Supabase.</p>
            </div>
            <button className="secondary" onClick={signOut} disabled={busy}>
              {busy ? "Aguarde..." : "Sair da conta"}
            </button>
          </div>
        ) : (
          <button className="primary" onClick={signIn} disabled={busy}>
            {busy ? "Redirecionando..." : "Entrar com Google"}
          </button>
        )}

        {error && <p className="error">{error}</p>}
        <div className="footnote">Nenhuma senha do Google é armazenada nesta aplicação. A autenticação é conduzida pelo Google e pelo Supabase Auth.</div>
      </section>
    </main>
  );
}
