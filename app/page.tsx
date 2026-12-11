"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

type Profile = { id: string; display_name: string | null; avatar_url: string | null };
const BASE_PATH = "/rpg";
const basePath = () => process.env.NODE_ENV === "production" ? BASE_PATH : "";

function Dashboard({ user, profile, onSignOut, busy }: { user: User; profile: Profile | null; onSignOut: () => void; busy: boolean }) {
  const [active, setActive] = useState("overview");
  const name = profile?.display_name || user.user_metadata.full_name || user.user_metadata.name || user.email?.split("@")[0] || "Jogador";
  const initials = String(name).slice(0, 1).toLocaleUpperCase("pt-BR");
  const sections = [
    { id: "overview", label: "Visão geral", symbol: "⌂" },
    { id: "campaigns", label: "Campanhas", symbol: "▤" },
    { id: "characters", label: "Personagens", symbol: "♙" },
  ];
  function goTo(id: string) {
    setActive(id);
    const target = document.getElementById(id);
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#overview" onClick={() => goTo("overview")}><span className="brand-mark">r</span><span><strong>rpg</strong><small>PLATAFORMA</small></span></a>
        <p className="nav-caption">ESPAÇO DE JOGO</p>
        <nav className="side-nav" aria-label="Navegação principal">
          {sections.map((item) => <button key={item.id} type="button" className={active === item.id ? "nav-link selected" : "nav-link"} onClick={() => goTo(item.id)}><span className="nav-symbol">{item.symbol}</span>{item.label}</button>)}
          <button className="nav-link" type="button" disabled title="Biblioteca em preparação"><span className="nav-symbol">▣</span>Biblioteca</button>
        </nav>
        <div className="sidebar-bottom">
          <div className="account-row"><div className="avatar">{profile?.avatar_url ? <img src={profile.avatar_url} alt="" /> : initials}</div><div className="account-text"><strong>{name}</strong><span>{user.email}</span></div><button className="logout" onClick={onSignOut} disabled={busy} aria-label="Sair da conta" title="Sair da conta">↗</button></div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar"><div className="breadcrumb">Espaço de jogo <span>/</span> <strong>Visão geral</strong></div><div className="top-actions"><span className="online"><i />Sessão ativa</span><button className="notification" type="button" aria-label="Notificações" disabled title="Notificações em preparação">♧</button><div className="avatar top-avatar">{initials}</div></div></header>
        <div className="content" id="overview">
          <section className="welcome"><div><p className="eyebrow">SEU ESPAÇO DE JOGO</p><h1>Olá, {name}.</h1><p>Organize suas campanhas, personagens e sessões em um só lugar.</p></div><span className="workspace-chip">Central de atividades</span></section>
          <section className="stats" aria-label="Resumo da conta">
            <article className="stat-card"><span className="stat-icon">▤</span><div><small>Campanhas</small><strong>—</strong><em>Nenhuma campanha listada</em></div></article>
            <article className="stat-card"><span className="stat-icon">♙</span><div><small>Personagens</small><strong>—</strong><em>Sua biblioteca pessoal</em></div></article>
            <article className="stat-card"><span className="stat-icon">◎</span><div><small>Convites pendentes</small><strong>—</strong><em>Sem dados disponíveis</em></div></article>
          </section>
          <section className="dashboard-grid">
            <div className="primary-column">
              <section className="surface-card" id="campaigns"><div className="card-heading"><div><p className="eyebrow">ACOMPANHAMENTO</p><h2>Minhas campanhas</h2></div><span className="disabled-action">Ver todas →</span></div><div className="empty-state"><div className="empty-symbol">▤</div><h3>Suas campanhas aparecerão aqui</h3><p>Quando você criar uma campanha ou aceitar um convite, poderá acompanhar tudo por esta área.</p><span className="status-label">Gerenciamento de campanhas em preparação</span></div></section>
              <section className="surface-card" id="characters"><div className="card-heading"><div><p className="eyebrow">SUA COLEÇÃO</p><h2>Meus personagens</h2></div><span className="disabled-action">Ver biblioteca →</span></div><div className="empty-state compact"><div className="empty-symbol">♙</div><h3>Nenhum personagem cadastrado</h3><p>Os personagens que você criar ou vincular ficarão organizados nesta seção.</p></div></section>
            </div>
            <aside className="secondary-column">
              <section className="surface-card"><div className="card-heading"><div><p className="eyebrow">ATUALIZAÇÕES</p><h2>Atividade recente</h2></div><span className="quiet-label">AGORA</span></div><div className="activity-empty"><i />Não há atividades recentes para exibir.</div></section>
              <section className="surface-card shortcuts"><div className="card-heading"><div><p className="eyebrow">ACESSO RÁPIDO</p><h2>Atalhos</h2></div></div><button className="shortcut" onClick={() => goTo("campaigns")}><span>▤</span><div><strong>Minhas campanhas</strong><small>Acompanhe seus espaços de jogo</small></div><b>→</b></button><button className="shortcut" onClick={() => goTo("characters")}><span>♙</span><div><strong>Meus personagens</strong><small>Acesse sua coleção pessoal</small></div><b>→</b></button></section>
              <section className="help-card"><span>?</span><div><strong>Precisa de ajuda?</strong><p>Consulte as orientações da plataforma e conheça os recursos disponíveis.</p><small>Central de ajuda em preparação</small></div></section>
            </aside>
          </section>
          <footer className="footer"><span>RPG Plataforma</span><span>Ambiente em desenvolvimento</span></footer>
        </div>
      </div>
      <nav className="mobile-nav" aria-label="Navegação mobile">{sections.slice(0, 3).map((item) => <button key={item.id} type="button" className={active === item.id ? "mobile-link active" : "mobile-link"} onClick={() => goTo(item.id)}><span>{item.symbol}</span>{item.id === "overview" ? "Início" : item.label}</button>)}<button type="button" className="mobile-link" disabled><span>▣</span>Biblioteca</button></nav>
    </main>
  );
}

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const callbackHandled = useRef(false);

  const loadProfile = useCallback(async (currentUser: User | null) => {
    setProfile(null);
    if (!currentUser) return;
    const supabase = createClient();
    const { data, error: profileError } = await supabase.from("profiles").select("id, display_name, avatar_url").eq("id", currentUser.id).maybeSingle();
    if (profileError) setError("Login realizado, mas não foi possível consultar o perfil: " + profileError.message);
    setProfile(data);
  }, []);

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));

    async function initializeSession() {
      const code = new URLSearchParams(window.location.search).get("code");
      if (code && !callbackHandled.current) {
        callbackHandled.current = true;
        const { error: callbackError } = await supabase.auth.exchangeCodeForSession(code);
        if (!active) return;
        if (callbackError) {
          const { data: existingUser } = await supabase.auth.getUser();
          if (!existingUser.user) setError("Não foi possível concluir o login: " + callbackError.message);
          else setError(null);
        } else setError(null);
        window.history.replaceState({}, document.title, basePath() + "/");
      }
      const { data, error: sessionError } = await supabase.auth.getUser();
      if (!active) return;
      if (sessionError && sessionError.name !== "AuthSessionMissingError") setError(sessionError.message);
      else if (data.user) setError(null);
      setUser(data.user);
      await loadProfile(data.user);
      if (active) setLoading(false);
    }
    void initializeSession();
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, [loadProfile]);

  async function signIn() {
    setBusy(true);
    setError(null);
    const supabase = createClient();
    const redirectTo = window.location.origin + basePath() + "/";
    const { error: signInError } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo, queryParams: { prompt: "select_account" } } });
    if (signInError) { setError(signInError.message); setBusy(false); }
  }

  async function signOut() {
    setBusy(true);
    const supabase = createClient();
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) setError(signOutError.message);
    else setError(null);
    setUser(null);
    setProfile(null);
    setBusy(false);
  }

  if (loading) return <main className="auth-shell"><div className="auth-card"><span className="loading-mark" /><p className="auth-muted">Verificando sua sessão...</p></div></main>;
  if (user) return <><Dashboard user={user} profile={profile} onSignOut={signOut} busy={busy} />{error && <div className="global-error" role="alert">{error}</div>}</>;

  return <main className="auth-shell"><section className="auth-card"><div className="auth-brand"><span className="brand-mark">r</span><span><strong>rpg</strong><small>PLATAFORMA</small></span></div><p className="eyebrow">SEU ESPAÇO DE JOGO</p><h1>Entre para continuar</h1><p className="auth-description">Acesse suas campanhas, personagens e sessões em um só lugar.</p><button className="google-button" onClick={signIn} disabled={busy}><span className="google-mark">G</span>{busy ? "Redirecionando..." : "Continuar com Google"}</button>{error && <p className="error-message" role="alert">{error}</p>}<p className="auth-footnote">A autenticação é protegida pelo Google e pelo Supabase.</p></section></main>;
}
