"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

type Profile = {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
};

const PRODUCTION_BASE_PATH = "/rpg";

function getSiteBasePath() {
  return process.env.NODE_ENV === "production" ? PRODUCTION_BASE_PATH : "";
}

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileChecked, setProfileChecked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const callbackHandled = useRef(false);

  const loadProfile = useCallback(async (currentUser: User | null) => {
    setProfile(null);
    setProfileChecked(false);
    if (!currentUser) return;

    const supabase = createClient();
    const { data, error: profileError } = await supabase
      .from("profiles")
      .select("id, display_name, avatar_url")
      .eq("id", currentUser.id)
      .maybeSingle();

    if (profileError) {
      setError(`Login realizado, mas não foi possível consultar o perfil: ${profileError.message}`);
    }

    setProfile(data);
    setProfileChecked(true);
  }, []);

  useEffect(() => {
    const supabase = createClient();
    let active = true;

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        const nextUser = session?.user ?? null;
        setUser(nextUser);
      },
    );

    async function initializeSession() {
      const authorizationCode = new URLSearchParams(window.location.search).get("code");

      if (authorizationCode && !callbackHandled.current) {
        callbackHandled.current = true;
        const { error: callbackError } =
          await supabase.auth.exchangeCodeForSession(authorizationCode);

        if (!active) return;

        if (callbackError) {
          // A callback can be replayed after a prior successful exchange.
          // Only report the PKCE error when there is no valid session.
          const { data: existingUser } = await supabase.auth.getUser();
          if (!existingUser.user) {
            setError(`Não foi possível concluir o login: ${callbackError.message}`);
          } else {
            setError(null);
          }
        } else {
          setError(null);
        }

        // Remove the one-time authorization code whether the exchange succeeded
        // or an already-established session made a replay harmless.
        window.history.replaceState({}, document.title, `${getSiteBasePath()}/`);
      }

      const { data, error: sessionError } = await supabase.auth.getUser();
      if (!active) return;

      // No session is the normal state for a signed-out visitor.
      if (sessionError && sessionError.name !== "AuthSessionMissingError") {
        setError(sessionError.message);
      } else if (data.user) {
        setError(null);
      }
      setUser(data.user);
      await loadProfile(data.user);

      if (active) setLoading(false);
    }

    void initializeSession();

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [loadProfile]);

  async function signIn() {
    setBusy(true);
    setError(null);

    const supabase = createClient();
    const redirectTo = `${window.location.origin}${getSiteBasePath()}/`;
    const { error: signInError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo,
        queryParams: { prompt: "select_account" },
      },
    });

    if (signInError) {
      setError(signInError.message);
      setBusy(false);
    }
  }

  async function signOut() {
    setBusy(true);
    const supabase = createClient();
    const { error: signOutError } = await supabase.auth.signOut();

    if (signOutError) setError(signOutError.message);
    else setError(null);
    setUser(null);
    setProfile(null);
    setProfileChecked(false);
    setBusy(false);
  }

  return (
    <main className="shell">
      <section className="panel">
        <span className="eyebrow">RPG PLATFORM · AMBIENTE DE TESTE</span>
        <h1>Autenticação</h1>
        <p className="intro">
          Vamos validar a entrada com Google e a criação do perfil no Supabase.
        </p>

        {loading ? (
          <p className="status">Verificando sessão...</p>
        ) : user ? (
          <div className="account">
            <div className="avatar">
              {(user.user_metadata.full_name ?? user.email ?? "U").slice(0, 1).toUpperCase()}
            </div>
            <div>
              <strong>Login realizado</strong>
              <p>{user.user_metadata.full_name ?? "Conta Google"}</p>
              <p className="muted">{user.email}</p>
              <p className="success">Sessão autenticada pelo Supabase.</p>
            </div>
            <div className="profile-check">
              <strong>Perfil no banco de dados</strong>
              {!profileChecked ? (
                <p className="status">Consultando public.profiles...</p>
              ) : profile ? (
                <p className="success">
                  Perfil encontrado · {profile.display_name ?? "Sem nome de exibição"}
                </p>
              ) : (
                <p className="error">Nenhum perfil encontrado para esta conta.</p>
              )}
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
        <div className="footnote">
          Nenhuma senha do Google é armazenada nesta aplicação. A autenticação é
          conduzida pelo Google e pelo Supabase Auth.
        </div>
      </section>
    </main>
  );
}
