import conexao from "../config/database.js";

class Relatorio {
  static async participantesComInscricoes() {
    const [linhas] = await conexao.execute(`
      SELECT
        p.id,
        p.nome,
        p.email,
        p.instituicao,
        p.curso,
        p.tipo,
        COUNT(i.id) AS total_inscricoes,
        COALESCE(SUM(a.carga_horaria), 0) AS carga_horaria_total,
        COALESCE(SUM(CASE WHEN i.presenca = 'Presente' THEN 1 ELSE 0 END), 0) AS total_presencas
      FROM Participante p
      INNER JOIN Inscricao i ON i.participante_id = p.id
      INNER JOIN Atividade a ON a.id = i.atividade_id
      GROUP BY p.id, p.nome, p.email, p.instituicao, p.curso, p.tipo
      ORDER BY total_inscricoes DESC, p.nome ASC
    `);
    return linhas;
  }

  static async atividadesComInscricoes() {
    const [linhas] = await conexao.execute(`
      SELECT
        a.id,
        a.titulo,
        a.tipo,
        a.data,
        a.carga_horaria,
        a.vagas,
        e.nome AS evento_nome,
        COUNT(i.id) AS total_inscritos,
        COALESCE(SUM(CASE WHEN i.presenca = 'Presente' THEN 1 ELSE 0 END), 0) AS total_presentes
      FROM Atividade a
      INNER JOIN Evento e ON e.id = a.evento_id
      INNER JOIN Inscricao i ON i.atividade_id = a.id
      INNER JOIN Participante p ON p.id = i.participante_id
      GROUP BY a.id, a.titulo, a.tipo, a.data, a.carga_horaria, a.vagas, e.nome
      ORDER BY total_inscritos DESC, a.titulo ASC
    `);
    return linhas;
  }

  static async eventosComOrganizadores() {
  const [linhas] = await conexao.execute(`
    SELECT
      Evento.id,
      Evento.nome AS evento,
      Evento.local,
      Evento.data_inicio,
      Evento.data_fim,
      Usuarios.nome AS organizador
    FROM Evento
    INNER JOIN usuarios
      ON Evento.idUsuario = usuarios.id
  `);

  return linhas;
}

  static async resumoDashboard() {
    const [linhas] = await conexao.execute(`
      SELECT
        (SELECT COUNT(*) FROM Participante) AS totalParticipantes,
        (SELECT COUNT(*) FROM Evento WHERE status = 'Aberto') AS totalEventosAtivos,
        (SELECT COUNT(*) FROM Atividade) AS totalAtividades,
        (SELECT COUNT(*) FROM Inscricao WHERE status = 'Confirmado') AS totalInscricoes
    `);
    return (
      linhas[0] || {
        totalParticipantes: 0,
        totalEventosAtivos: 0,
        totalAtividades: 0,
        totalInscricoes: 0
      }
    );
  }
}

export default Relatorio;
