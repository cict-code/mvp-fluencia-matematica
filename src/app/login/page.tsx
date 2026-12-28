"use client";

import { useState, type FormEvent } from "react";
import { AccessPage } from "@/components/access-page";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!identifier.trim() || !password) {
      setError("Preencha seu código ou email e sua senha.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ identifier, password }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error ?? "Não foi possível entrar.");
        return;
      }
      router.replace(result.destination);
      router.refresh();
    } catch {
      setError("Não foi possível conectar ao servidor.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <AccessPage>
      <span className="eyebrow">Rede municipal</span>
      <h1>Entrar na plataforma</h1>
      <p>Use o código de acesso ou o e-mail cadastrado na escola.</p>
      <form onSubmit={submit} className="login-form" aria-busy={busy}>
        <label htmlFor="identifier">Código de acesso ou e-mail</label>
        <input
          id="identifier"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          placeholder="ITA2026.0001 ou seu email"
          autoComplete="username"
        />
        <label htmlFor="password">Senha</label>
        <div className="password-wrap">
          <input
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type={showPassword ? "text" : "password"}
            placeholder="Digite sua senha"
            autoComplete="current-password"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
          >
            <Icon name={showPassword ? "eyeOff" : "eye"} size={19} />
          </button>
        </div>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="button button-primary login-submit"
        >
          {busy ? "Entrando..." : "Entrar"} <Icon name="arrow" size={18} />
        </button>
      </form>
      <div className="login-help">
        <Icon name="lock" size={20} />
        <div>
          <strong>Esqueceu sua senha?</strong>
          <p>Peça ajuda ao professor ou à coordenação da sua escola.</p>
        </div>
      </div>
    </AccessPage>
  );
}
