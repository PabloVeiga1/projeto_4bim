import { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { IoBarChartOutline, IoHomeOutline, IoLogOutOutline } from "react-icons/io5";

import apiRequest from "../services/api";
import "../styles/Participantes.css";
import "../styles/Relatorios.css";

const PAGE_SIZE = 10;

function formatarData(dataStr) {
  if (!dataStr) return "—";
  return new Date(dataStr).toLocaleDateString("pt-BR", { timeZone: "UTC" });
}

function formatarTipoParticipante(tipo) {
  if (Number(tipo) === 1) return "Estudante";
  if (Number(tipo) === 2) return "Professor";
  return `Tipo ${tipo ?? "—"}`;
}

export default function Relatorios() {
  const [abaAtiva, setAbaAtiva] = useState("participantes");
  const [relatorioParticipantes, setRelatorioParticipantes] = useState([]);
  const [relatorioAtividades, setRelatorioAtividades] = useState([]);
  const [relatorioEventos, setRelatorioEventos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [busca, setBusca] = useState("");
  const [pagina, setPagina] = useState(0);

  const navigate = useNavigate();

  const carregarRelatorios = async () => {
    setCarregando(true);
    setErro("");
    try {
      const [dadosParticipantes, dadosAtividades, dadosEventos] = await Promise.all([
        apiRequest("/relatorios/participantes"),
        apiRequest("/relatorios/atividades"),
        apiRequest("/relatorios/eventos")
      ]);
      setRelatorioParticipantes(dadosParticipantes);
      setRelatorioAtividades(dadosAtividades);
      setRelatorioEventos(dadosEventos);
    } catch (error) {
      setErro(error.message || "Erro ao carregar relatórios.");
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    let ativo = true;

    Promise.all([
      apiRequest("/relatorios/participantes"),
      apiRequest("/relatorios/atividades"),
      apiRequest("/relatorios/eventos")
    ])
      .then(([dadosParticipantes, dadosAtividades, dadosEventos]) => {
        if (ativo) {
          setRelatorioParticipantes(dadosParticipantes);
          setRelatorioAtividades(dadosAtividades);
          setRelatorioEventos(dadosEventos);
        }
      })
      .catch((error) => {
        if (ativo) setErro(error.message || "Erro ao carregar relatórios.");
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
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

  const handleTrocarAba = (novaAba) => {
    setAbaAtiva(novaAba);
    setBusca("");
    setPagina(0);
  };

  const handleBuscaChange = (valor) => {
    setBusca(valor);
    setPagina(0);
  };

  const dadosFiltrados = useMemo(() => {
    const termo = busca.toLowerCase();

  if (abaAtiva === "participantes") {
    return relatorioParticipantes.filter((item) => {
      return (
        item.nome?.toLowerCase().includes(termo) ||
        item.email?.toLowerCase().includes(termo) ||
        item.instituicao?.toLowerCase().includes(termo) ||
        item.curso?.toLowerCase().includes(termo)
      );
    });
  }

  if (abaAtiva === "eventos") {
    return relatorioEventos.filter((item) => {
      return (
        item.evento?.toLowerCase().includes(termo) ||
        item.local?.toLowerCase().includes(termo) ||
        item.organizador?.toLowerCase().includes(termo)
      );
    });
  }

  return relatorioAtividades.filter((item) => {
    return (
      item.titulo?.toLowerCase().includes(termo) ||
      item.tipo?.toLowerCase().includes(termo) ||
      item.evento_nome?.toLowerCase().includes(termo)
    );
  });
}, [abaAtiva,busca,relatorioParticipantes,relatorioAtividades,relatorioEventos]);

  const totalPaginas = Math.ceil(dadosFiltrados.length / PAGE_SIZE);
  const paginaAtual = totalPaginas > 0 ? Math.min(pagina, totalPaginas - 1) : 0;
  const dadosPagina = dadosFiltrados.slice(
    paginaAtual * PAGE_SIZE,
    paginaAtual * PAGE_SIZE + PAGE_SIZE
  );

  const totalParticipantes = relatorioParticipantes.length;
  const totalInscricoesGeral = relatorioParticipantes.reduce(
    (acc, item) => acc + Number(item.total_inscricoes || 0),
    0
  );
  const totalCargaHorariaGeral = relatorioParticipantes.reduce(
    (acc, item) => acc + Number(item.carga_horaria_total || 0),
    0
  );
  const totalPresencasGeral = relatorioParticipantes.reduce(
    (acc, item) => acc + Number(item.total_presencas || 0),
    0
  );

  return (
    <div className="participantes-page">
      <nav className="navbar">
        <div className="navbar-content">
          <Link to="/dashboard" className="navbar-logo">
            <IoBarChartOutline />
            <span>Portal de Relatórios</span>
          </Link>

          <div className="navbar-right">
            <Link to="/dashboard" className="btn-nav-dashboard">
              <IoHomeOutline />
              <span>Dashboard</span>
            </Link>

            <span className="navbar-user">Administrador</span>

            <button onClick={handleLogout} className="btn-logout">
              <IoLogOutOutline />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </nav>

      <main className="content-container">
        <div className="content-header">
          <div>
            <h1>Relatórios</h1>
            <p>
              Consolidado de participação, inscrições e carga horária por participante e atividade
            </p>
          </div>

          <button
            type="button"
            className="btn-primary-action"
            onClick={carregarRelatorios}
            disabled={carregando}
          >
            {carregando ? "Atualizando..." : "Atualizar dados"}
          </button>
        </div>

        <div className="stats-row">
          <div className="stat-box">
            <span className="stat-title">Participantes Inscritos</span>
            <span className="stat-number">{totalParticipantes}</span>
          </div>

          <div className="stat-box">
            <span className="stat-title">Total de Inscrições</span>
            <span className="stat-number">{totalInscricoesGeral}</span>
          </div>

          <div className="stat-box">
            <span className="stat-title">Carga Horária Acumulada</span>
            <span className="stat-number">{totalCargaHorariaGeral}h</span>
          </div>

          <div className="stat-box">
            <span className="stat-title">Presenças Confirmadas</span>
            <span className="stat-number stat-green">{totalPresencasGeral}</span>
          </div>
        </div>

        <div className="relatorios-tabs">
          <button
            type="button"
            className={`relatorio-tab ${abaAtiva === "participantes" ? "ativa" : ""}`}
            onClick={() => handleTrocarAba("participantes")}
          >
            Participantes e Inscrições
          </button>

          <button
            type="button"
            className={`relatorio-tab ${abaAtiva === "atividades" ? "ativa" : ""}`}
            onClick={() => handleTrocarAba("atividades")}
          >
            Atividades e Ocupação
          </button>

          <button
  type="button"
  className={`relatorio-tab ${abaAtiva === "eventos" ? "ativa" : ""}`}
  onClick={() => handleTrocarAba("eventos")}
>
  Eventos e Organizadores
</button>
        </div>

        <div className="filters-bar">
          <div className="search-wrapper">
            <input
              type="text"
             placeholder={
  abaAtiva === "participantes"
    ? "Pesquisar por participante, e-mail, instituição ou curso..."
    : abaAtiva === "eventos"
      ? "Pesquisar por evento, local ou organizador..."
      : "Pesquisar por atividade, tipo ou evento..."
}
              value={busca}
              onChange={(e) => handleBuscaChange(e.target.value)}
              className="input-search"
            />

            {busca && (
              <button
                type="button"
                className="btn-clear-search"
                onClick={() => handleBuscaChange("")}
              >
                Limpar
              </button>
            )}
          </div>
        </div>

        
<div className="table-wrapper">
  {abaAtiva === "participantes" ? (
    <table className="solid-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Participante</th>
          <th>E-mail</th>
          <th>Instituição / Curso</th>
          <th>Tipo</th>
          <th className="th-center">Inscrições</th>
          <th className="th-center">Carga Horária</th>
          <th className="th-center">Presenças</th>
        </tr>
      </thead>
      <tbody>
        {carregando ? (
          <tr>
            <td colSpan="8" className="empty-message">
              Carregando relatório...
            </td>
          </tr>
        ) : erro ? (
          <tr>
            <td colSpan="8" className="empty-message">
              {erro}{" "}
              <button type="button" onClick={carregarRelatorios}>
                Tentar novamente
              </button>
            </td>
          </tr>
        ) : dadosPagina.length > 0 ? (
          dadosPagina.map((p) => (
            <tr key={p.id}>
              <td className="cell-id">{p.id}</td>
              <td className="cell-name">{p.nome}</td>
              <td className="cell-email">{p.email}</td>
              <td className="cell-sub">
                {p.instituicao || "—"} · {p.curso || "—"}
              </td>
              <td>
                <span className="pill-nivel">
                  {formatarTipoParticipante(p.tipo)}
                </span>
              </td>
              <td className="cell-center">
                <span className="relatorio-badge badge-azul">
                  {Number(p.total_inscricoes)}
                </span>
              </td>
              <td className="cell-center">
                <span className="relatorio-badge badge-neutro">
                  {Number(p.carga_horaria_total)}h
                </span>
              </td>
              <td className="cell-center">
                <span className="relatorio-badge badge-verde">
                  {Number(p.total_presencas)}
                </span>
              </td>
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan="8" className="empty-message">
              {busca
                ? "Nenhum participante encontrado para o filtro informado."
                : "Nenhuma inscrição cadastrada no banco de dados ainda."}
            </td>
          </tr>
        )}
      </tbody>
    </table>
  ) : abaAtiva === "eventos" ? (
    <table className="solid-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Evento</th>
          <th>Local</th>
          <th>Data de Início</th>
          <th>Data de Término</th>
          <th>Organizador</th>
        </tr>
      </thead>
      <tbody>
        {carregando ? (
          <tr>
            <td colSpan="6" className="empty-message">
              Carregando relatório...
            </td>
          </tr>
        ) : erro ? (
          <tr>
            <td colSpan="6" className="empty-message">
              {erro}{" "}
              <button type="button" onClick={carregarRelatorios}>
                Tentar novamente
              </button>
            </td>
          </tr>
        ) : dadosPagina.length > 0 ? (
          dadosPagina.map((evento) => (
            <tr key={evento.id}>
              <td className="cell-id">{evento.id}</td>
              <td className="cell-name">{evento.evento}</td>
              <td className="cell-sub">{evento.local || "—"}</td>
              <td>{formatarData(evento.data_inicio)}</td>
              <td>{formatarData(evento.data_fim)}</td>
              <td>{evento.organizador || "—"}</td>
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan="6" className="empty-message">
              {busca
                ? "Nenhum evento encontrado para o filtro informado."
                : "Nenhum evento cadastrado no banco de dados."}
            </td>
          </tr>
        )}
      </tbody>
    </table>
  ) : (
    <table className="solid-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Atividade</th>
          <th>Evento</th>
          <th>Tipo</th>
          <th>Data</th>
          <th className="th-center">Vagas</th>
          <th className="th-center">Inscritos</th>
          <th className="th-center">Presentes</th>
        </tr>
      </thead>
      <tbody>
        {carregando ? (
          <tr>
            <td colSpan="8" className="empty-message">
              Carregando relatório...
            </td>
          </tr>
        ) : erro ? (
          <tr>
            <td colSpan="8" className="empty-message">
              {erro}{" "}
              <button type="button" onClick={carregarRelatorios}>
                Tentar novamente
              </button>
            </td>
          </tr>
        ) : dadosPagina.length > 0 ? (
          dadosPagina.map((a) => (
            <tr key={a.id}>
              <td className="cell-id">{a.id}</td>
              <td className="cell-name">{a.titulo}</td>
              <td className="cell-sub">{a.evento_nome || "—"}</td>
              <td>
                <span className="pill-nivel">{a.tipo}</span>
              </td>
              <td>{formatarData(a.data)}</td>
              <td className="cell-center">{a.vagas ?? "—"}</td>
              <td className="cell-center">
                <span className="relatorio-badge badge-azul">
                  {Number(a.total_inscritos)}
                </span>
              </td>
              <td className="cell-center">
                <span className="relatorio-badge badge-verde">
                  {Number(a.total_presentes)}
                </span>
              </td>
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan="8" className="empty-message">
              {busca
                ? "Nenhuma atividade encontrada para o filtro informado."
                : "Nenhuma atividade possui inscrições cadastradas no banco de dados ainda."}
            </td>
          </tr>
        )}
      </tbody>
    </table>
  )}
</div>

        {totalPaginas > 1 && (
          <div className="paginacao-bar">
            <button
              type="button"
              className="btn-paginacao"
              disabled={paginaAtual === 0}
              onClick={() => setPagina((p) => Math.max(p - 1, 0))}
            >
              &#8592; Anterior
            </button>
            <span className="paginacao-info">
              Página {paginaAtual + 1} de {totalPaginas}
            </span>
            <button
              type="button"
              className="btn-paginacao"
              disabled={paginaAtual >= totalPaginas - 1}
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
