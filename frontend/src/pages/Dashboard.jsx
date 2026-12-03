import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  IoHomeOutline,
  IoPeopleOutline,
  IoPersonAddOutline,
  IoCalendarOutline,
  IoLayersOutline,
  IoMicOutline,
  IoReceiptOutline,
  IoBarChartOutline,
  IoShieldCheckmarkOutline,
  IoLogOutOutline,
  IoArrowForwardOutline
} from "react-icons/io5";

import apiRequest from "../services/api";
import "../styles/Dashboard.css";

function Dashboard() {
  const [usuario, setUsuario] = useState(null);
  const [resumo, setResumo] = useState({
    totalParticipantes: 0,
    totalEventosAtivos: 0,
    totalAtividades: 0,
    totalInscricoes: 0
  });
  const [carregandoResumo, setCarregandoResumo] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let ativo = true;

    fetch("http://localhost:3000/api/auth/me", {
      credentials: "include"
    })
      .then(async (response) => {
        const data = await response.json();
        if (ativo && response.ok && data?.usuario) {
          setUsuario(data.usuario);
        }
      })
      .catch((err) => {
        console.error("Erro ao carregar usuário:", err);
      });

    apiRequest("/relatorios/resumo")
      .then((dados) => {
        if (ativo && dados) {
          setResumo({
            totalParticipantes: Number(dados.totalParticipantes ?? 0),
            totalEventosAtivos: Number(dados.totalEventosAtivos ?? 0),
            totalAtividades: Number(dados.totalAtividades ?? 0),
            totalInscricoes: Number(dados.totalInscricoes ?? 0)
          });
        }
      })
      .catch((err) => {
        console.error("Erro ao carregar indicadores:", err);
      })
      .finally(() => {
        if (ativo) setCarregandoResumo(false);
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

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h2>Eventos IFAL</h2>
          <span className="sidebar-tag">Portal Acadêmico</span>
        </div>

        <nav className="sidebar-nav">
          <Link to="/dashboard" className="nav-item ativo">
            <IoHomeOutline className="nav-icon" />
            <span>Início</span>
          </Link>

          <Link to="/participantes" className="nav-item">
            <IoPeopleOutline className="nav-icon" />
            <span>Participantes</span>
          </Link>

          <Link to="/eventos" className="nav-item">
            <IoCalendarOutline className="nav-icon" />
            <span>Eventos</span>
          </Link>

          <Link to="/atividades" className="nav-item">
            <IoLayersOutline className="nav-icon" />
            <span>Atividades</span>
          </Link>

          <Link to="/inscricoes" className="nav-item">
            <IoReceiptOutline className="nav-icon" />
            <span>Inscrições</span>
          </Link>

          <Link to="/relatorios" className="nav-item">
            <IoBarChartOutline className="nav-icon" />
            <span>Relatórios</span>
          </Link>

          <Link to="/palestrantes" className="nav-item">
            <IoMicOutline className="nav-icon" />
            <span>Palestrantes</span>
          </Link>

          <Link to="/usuarios" className="nav-item">
            <IoShieldCheckmarkOutline className="nav-icon" />
            <span>Usuários</span>
          </Link>
        </nav>

        <div className="sidebar-footer">
          <p className="sidebar-user-greeting">
            Olá, {usuario?.nome || "visitante"}
          </p>
          <button
            type="button"
            onClick={handleLogout}
            className="btn-sidebar-logout"
          >
            <IoLogOutOutline className="btn-icon" />
            <span>Sair da conta</span>
          </button>
        </div>
      </aside>

      {/* Conteúdo Principal */}
      <main className="dashboard-main">
        {/* Header Superior */}
        <header className="dashboard-header">
          <div>
            <h1>Painel Principal</h1>
            <p>Visão geral e gestão de eventos acadêmicos</p>
          </div>
        </header>

        <section className="dashboard-boas-vindas">
          <div className="boas-vindas-content">
            <h2>Gerencie seus eventos e participantes</h2>
            <p>
              Acompanhe inscrições, controle presenças e organize as atividades acadêmicas
              com rapidez em um único lugar.
            </p>
          </div>
          <Link to="/participantes" className="btn-boas-vindas">
            <span>Ver Participantes</span>
            <IoArrowForwardOutline className="btn-icon" />
          </Link>
        </section>

        <section className="dashboard-indicadores">
          <article className="indicador-card">
            <span className="indicador-rotulo">Participantes</span>
            <h2 className="indicador-valor">
              {carregandoResumo ? "..." : resumo.totalParticipantes}
            </h2>
            <p className="indicador-descricao">Membros cadastrados</p>
          </article>

          <article className="indicador-card">
            <span className="indicador-rotulo">Eventos Ativos</span>
            <h2 className="indicador-valor">
              {carregandoResumo ? "..." : resumo.totalEventosAtivos}
            </h2>
            <p className="indicador-descricao">Eventos em andamento</p>
          </article>

          <article className="indicador-card">
            <span className="indicador-rotulo">Atividades</span>
            <h2 className="indicador-valor">
              {carregandoResumo ? "..." : resumo.totalAtividades}
            </h2>
            <p className="indicador-descricao">Palestras e oficinas</p>
          </article>

          <article className="indicador-card">
            <span className="indicador-rotulo">Inscrições</span>
            <h2 className="indicador-valor">
              {carregandoResumo ? "..." : resumo.totalInscricoes}
            </h2>
            <p className="indicador-descricao">Inscrições confirmadas</p>
          </article>
        </section>

        <section className="dashboard-acessos">
          <div className="secao-titulo">
            <h2>Acesso Rápido</h2>
            <p>Navegue diretamente pelas áreas do sistema</p>
          </div>

          <div className="acessos-grid">
            <Link to="/participantes" className="acesso-card destaque">
              <div className="card-top-row">
                <IoPeopleOutline className="card-icon" />
              </div>
              <h3>Participantes</h3>
              <p>Visualizar lista, filtrar status e gerenciar membros.</p>
            </Link>

            <Link to="/participantesform" className="acesso-card">
              <div className="card-top-row">
                <IoPersonAddOutline className="card-icon" />
              </div>
              <h3>Novo Participante</h3>
              <p>Cadastrar novo estudante, professor ou visitante.</p>
            </Link>

            <Link to="/inscricoes" className="acesso-card">
              <div className="card-top-row">
                <IoReceiptOutline className="card-icon" />
              </div>
              <h3>Inscrições</h3>
              <p>Cadastre e acompanhe inscrições em atividades.</p>
            </Link>

            <Link to="/eventos" className="acesso-card">
              <div className="card-top-row">
                <IoCalendarOutline className="card-icon" />
              </div>
              <h3>Eventos</h3>
              <p>Gerencie datas, locais e cronogramas acadêmicos.</p>
            </Link>

            <Link to="/atividades" className="acesso-card">
              <div className="card-top-row">
                <IoLayersOutline className="card-icon" />
              </div>
              <h3>Atividades</h3>
              <p>Gerencie palestras, minicursos e mesas-redondas.</p>
            </Link>

            <Link to="/palestrantes" className="acesso-card">
              <div className="card-top-row">
                <IoMicOutline className="card-icon" />
              </div>
              <h3>Palestrantes</h3>
              <p>Cadastro e gerenciamento de palestrantes convidados.</p>
            </Link>

            <Link to="/relatorios" className="acesso-card">
              <div className="card-top-row">
                <IoBarChartOutline className="card-icon" />
              </div>
              <h3>Relatórios</h3>
              <p>Consulte inscrições, carga horária e presenças agrupadas.</p>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
