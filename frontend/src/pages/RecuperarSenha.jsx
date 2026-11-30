import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  IoMailOutline,
  IoLockClosedOutline,
  IoEyeOutline,
  IoEyeOffOutline,
} from "react-icons/io5";

import "../styles/Login.css";

export default function RecuperarSenha() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (novaSenha.length < 8) {
      setError("A nova senha deve ter no mínimo 8 caracteres.");
      return;
    }

    if (novaSenha !== confirmarSenha) {
      setError("As senhas não coincidem.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("http://localhost:3000/api/recuperar-senha", {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, novaSenha }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || "Erro ao alterar senha.");
      }

      setSuccess(data.message || "Senha alterada com sucesso!");
      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (err) {
      setError(err.message || "Erro ao conectar com o servidor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-wrapper">
      <main className="login-card">
        <div className="login-header">
          <div className="login-title-row">
            <h1>Recuperar senha</h1>
          </div>
          <p>Informe seu e-mail cadastrado e defina uma nova senha</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">E-mail</label>
            <div className="input-box">
              <IoMailOutline className="field-icon" />
              <input
                type="email"
                id="email"
                name="email"
                placeholder="seu.email@exemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>
          </div>

          <div className="form-group">
            <div className="label-row">
              <label htmlFor="novaSenha">Nova senha</label>
              <button
                type="button"
                className="btn-toggle-eye"
                onClick={() => setShowPassword(!showPassword)}
                title={showPassword ? "Ocultar senha" : "Ver senha"}
              >
                {showPassword ? <IoEyeOffOutline /> : <IoEyeOutline />}
                <span>{showPassword ? "Ocultar" : "Mostrar"}</span>
              </button>
            </div>
            <div className="input-box">
              <IoLockClosedOutline className="field-icon" />
              <input
                type={showPassword ? "text" : "password"}
                id="novaSenha"
                name="novaSenha"
                placeholder="Mínimo de 8 caracteres"
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="confirmarSenha">Confirmar nova senha</label>
            <div className="input-box">
              <IoLockClosedOutline className="field-icon" />
              <input
                type={showPassword ? "text" : "password"}
                id="confirmarSenha"
                name="confirmarSenha"
                placeholder="Repita a nova senha"
                value={confirmarSenha}
                onChange={(e) => setConfirmarSenha(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
              />
            </div>
          </div>

          {error && (
            <p className="login-error" role="alert">
              {error}
            </p>
          )}

          {success && (
            <p className="login-success" role="status">
              {success}
            </p>
          )}

          <button
            type="submit"
            className="btn-solid-primary"
            disabled={loading}
          >
            <span>{loading ? "Salvando..." : "Alterar senha"}</span>
          </button>

          <button
            type="button"
            className="btn-solid-secondary"
            onClick={() => navigate("/login")}
            disabled={loading}
          >
            <span>Voltar ao login</span>
          </button>

          <p className="login-footer">
            Lembrou a senha? <Link to="/login">Entrar</Link>
          </p>
        </form>
      </main>
    </div>
  );
}
