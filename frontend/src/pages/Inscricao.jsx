import { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/Inscricao.css";

export default function Inscricao() {
  const [inscricoes, setInscricoes] = useState([]);
  const [atividades, setAtividades] = useState([]);
  const [participantes, setParticipantes] = useState([]);

  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [toastMessage, setToastMessage] = useState("");

  const [participanteId, setParticipanteId] = useState("");
  const [atividadeId, setAtividadeId] = useState("");
  const [inscrevendo, setInscrevendo] = useState(false);

  const [busca, setBusca] = useState("");
  const [pagina, setPagina] = useState(0);
  const PAGE_SIZE = 10;

  const navigate = useNavigate();

  const carregarDados = async () => {
    setCarregando(true);
    setErro("");
    try {
      const [resInsc, resAtiv, resPart] = await Promise.all([
        fetch("http://localhost:3000/api/inscricoes", { credentials: "include" }),
        fetch("http://localhost:3000/api/atividades", { credentials: "include" }),
        fetch("http://localhost:3000/api/participantes", { credentials: "include" })
      ]);

      const inscData = await resInsc.json();
      const ativData = await resAtiv.json();
      const partData = await resPart.json();

      if (!resInsc.ok) throw new Error(inscData.message || "Erro ao carregar inscrições.");

      setInscricoes(inscData);
      setAtividades(ativData);
      setParticipantes(partData);
    } catch (error) {
      setErro(error.message);
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    let ativo = true;
    Promise.all([
      fetch("http://localhost:3000/api/inscricoes", { credentials: "include" }).then(r => r.json()),
      fetch("http://localhost:3000/api/atividades", { credentials: "include" }).then(r => r.json()),
      fetch("http://localhost:3000/api/participantes", { credentials: "include" }).then(r => r.json())
    ])
      .then(([inscData, ativData, partData]) => {
        if (ativo) {
          setInscricoes(inscData);
          setAtividades(ativData);
          setParticipantes(partData);
        }
      })
      .catch((error) => {
        if (ativo) setErro(error.message);
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => { ativo = false; };
  }, []);

  const handleLogout = async () => {
    try {
      sessionStorage.removeItem("modo_visitante");
      await fetch("http://localhost:3000/api/auth/logout", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" }
      });
    } catch (err) {
      console.error("Erro ao sair:", err);
    } finally {
      navigate("/login");
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 2500);
  };

  const handleInscrever = async (e) => {
    e.preventDefault();
    if (!participanteId || !atividadeId) {
      showToast("Selecione o participante e a atividade.");
      return;
    }
    setInscrevendo(true);
    try {
      const response = await fetch("http://localhost:3000/api/inscricoes", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          participante_id: Number(participanteId),
          atividade_id: Number(atividadeId)
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "Erro ao realizar inscrição.");
      showToast(data.message || "Inscrição realizada!");
      setParticipanteId("");
      setAtividadeId("");
      // Recarregar inscrições
      const resInsc = await fetch("http://localhost:3000/api/inscricoes", { credentials: "include" });
      const inscData = await resInsc.json();
      setInscricoes(inscData);
    } catch (error) {
      showToast(error.message);
    } finally {
      setInscrevendo(false);
    }
  };

  const handleCancelar = async (id, titulo) => {
    if (window.confirm(`Deseja cancelar a inscrição em "${titulo}"?`)) {
      try {
        const response = await fetch(`http://localhost:3000/api/inscricoes/${id}`, {
          method: "DELETE",
          credentials: "include",
          headers: { "Content-Type": "application/json" }
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.message || "Erro ao cancelar inscrição.");
        setInscricoes((atual) => atual.filter((i) => i.id !== id));
        showToast(`Inscrição em "${titulo}" cancelada.`);
      } catch (error) {
        showToast(error.message);
      }
    }
  };

  const formatarData = (dataStr) => {
    if (!dataStr) return "—";
    const d = new Date(dataStr);
    return d.toLocaleDateString("pt-BR");
  };

  const formatarHora = (hora) => {
    if (!hora) return "—";
    return hora.slice(0, 5);
  };

  const inscricoesFiltradas = useMemo(() => {
    const termo = busca.toLowerCase();
    const resultado = inscricoes.filter((i) => {
      return (
        i.participante_nome?.toLowerCase().includes(termo) ||
        i.atividade_titulo?.toLowerCase().includes(termo) ||
        i.evento_nome?.toLowerCase().includes(termo) ||
        i.participante_email?.toLowerCase().includes(termo)
      );
    });
    setPagina(0);
    return resultado;
  }, [inscricoes, busca]);

  const totalPaginas = Math.ceil(inscricoesFiltradas.length / PAGE_SIZE);
  const inscricoesPagina = inscricoesFiltradas.slice(
    pagina * PAGE_SIZE,
    pagina * PAGE_SIZE + PAGE_SIZE
  );

  return (
    <div className="participantes-page">
      {toastMessage && (
        <div className="toast-box">
          <span>{toastMessage}</span>
        </div>
      )}

      <nav className="navbar">
        <div className="navbar-content">
          <Link to="/dashboard" className="navbar-logo">
            <span>Portal de Inscrições</span>
          </Link>
          <div className="navbar-right">
            <span className="navbar-user">Administrador</span>
            <button onClick={handleLogout} className="btn-logout">
              Sair
            </button>
          </div>
        </div>
      </nav>

      <main className="content-container">
        <div className="content-header">
          <div>
            <h1>Inscrições</h1>
            <p>Inscreva participantes em atividades e gerencie as inscrições</p>
          </div>
        </div>

        {/* Formulário de nova inscrição */}
        <div className="inscricao-form-card">
          <h3>Nova Inscrição</h3>
          <form onSubmit={handleInscrever} className="inscricao-form-row">
            <div className="inscricao-field">
              <label htmlFor="participante">Participante</label>
              <select
                id="participante"
                value={participanteId}
                onChange={(e) => setParticipanteId(e.target.value)}
                className="select-filter"
              >
                <option value="">Selecione um participante</option>
                {participantes.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nome} — {p.email}
                  </option>
                ))}
              </select>
            </div>

            <div className="inscricao-field">
              <label htmlFor="atividade">Atividade</label>
              <select
                id="atividade"
                value={atividadeId}
                onChange={(e) => setAtividadeId(e.target.value)}
                className="select-filter"
              >
                <option value="">Selecione uma atividade</option>
                {atividades.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.titulo} — {formatarData(a.data)} ({formatarHora(a.horario_inicio)} – {formatarHora(a.horario_fim)})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="btn-primary-action btn-inscrever"
              disabled={inscrevendo}
            >
              {inscrevendo ? "Inscrevendo..." : "Inscrever"}
            </button>
          </form>
        </div>

        {/* Estatísticas */}
        <div className="stats-row stats-row-3">
          <div className="stat-box">
            <span className="stat-title">Total de Inscrições</span>
            <span className="stat-number">{inscricoes.length}</span>
          </div>
          <div className="stat-box">
            <span className="stat-title">Participantes Inscritos</span>
            <span className="stat-number">
              {new Set(inscricoes.map((i) => i.participante_id)).size}
            </span>
          </div>
          <div className="stat-box">
            <span className="stat-title">Atividades com Inscrição</span>
            <span className="stat-number">
              {new Set(inscricoes.map((i) => i.atividade_id)).size}
            </span>
          </div>
        </div>

        {/* Busca */}
        <div className="filters-bar">
          <div className="search-wrapper">
            <input
              type="text"
              placeholder="Pesquisar por participante, atividade ou evento..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className="input-search"
            />
            {busca && (
              <button
                type="button"
                className="btn-clear-search"
                onClick={() => setBusca("")}
              >
                Limpar
              </button>
            )}
          </div>
        </div>

        {/* Tabela */}
        <div className="table-wrapper">
          <table className="solid-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Participante</th>
                <th>Atividade</th>
                <th>Evento</th>
                <th>Data</th>
                <th>Horário</th>
                <th>Status</th>
                <th className="th-actions">Ações</th>
              </tr>
            </thead>
            <tbody>
              {carregando ? (
                <tr>
                  <td colSpan="8" className="empty-message">Carregando inscrições...</td>
                </tr>
              ) : erro ? (
                <tr>
                  <td colSpan="8" className="empty-message">
                    {erro}{" "}
                    <button type="button" onClick={carregarDados}>Tentar novamente</button>
                  </td>
                </tr>
              ) : inscricoesPagina.length > 0 ? (
                inscricoesPagina.map((i) => (
                  <tr key={i.id}>
                    <td className="cell-id">{i.id}</td>
                    <td className="cell-name">{i.participante_nome}</td>
                    <td>{i.atividade_titulo}</td>
                    <td className="cell-sub">{i.evento_nome || "—"}</td>
                    <td>{formatarData(i.atividade_data)}</td>
                    <td>
                      {formatarHora(i.horario_inicio)} – {formatarHora(i.horario_fim)}
                    </td>
                    <td>
                      <span className="pill-nivel">{i.status}</span>
                    </td>
                    <td className="cell-actions">
                      <button
                        type="button"
                        onClick={() => handleCancelar(i.id, i.atividade_titulo)}
                        className="btn-table-delete"
                      >
                        Cancelar
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="empty-message">
                    Nenhuma inscrição encontrada.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Paginação */}
        {totalPaginas > 1 && (
          <div className="paginacao-bar">
            <button
              className="btn-paginacao"
              disabled={pagina === 0}
              onClick={() => setPagina((p) => p - 1)}
            >
              &#8592; Anterior
            </button>
            <span className="paginacao-info">
              Página {pagina + 1} de {totalPaginas}
            </span>
            <button
              className="btn-paginacao"
              disabled={pagina >= totalPaginas - 1}
              onClick={() => setPagina((p) => p + 1)}
            >
              Próxima &#8594;
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
