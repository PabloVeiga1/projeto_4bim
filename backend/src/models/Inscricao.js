import conexao from "../config/database.js";

class Inscricao {
  static async listar() {
    const [inscricoes] = await conexao.execute(`
      SELECT
        i.id,
        i.data_inscricao,
        i.status,
        i.presenca,
        i.participante_id,
        i.atividade_id,
        p.nome   AS participante_nome,
        p.email  AS participante_email,
        a.titulo AS atividade_titulo,
        a.data   AS atividade_data,
        a.horario_inicio,
        a.horario_fim,
        a.sala,
        e.nome   AS evento_nome
      FROM Inscricao i
      JOIN Participante p ON p.id = i.participante_id
      JOIN Atividade    a ON a.id = i.atividade_id
      LEFT JOIN Evento  e ON e.id = a.evento_id
      ORDER BY i.id DESC
    `);
    return inscricoes;
  }

  static async buscarPorId(id) {
    const [inscricoes] = await conexao.execute(
      "SELECT * FROM Inscricao WHERE id = ?",
      [id]
    );
    return inscricoes[0] || null;
  }

  static async buscarPorParticipante(participanteId) {
    const [inscricoes] = await conexao.execute(`
      SELECT
        i.id,
        i.data_inscricao,
        i.status,
        i.presenca,
        i.atividade_id,
        a.titulo AS atividade_titulo,
        a.data   AS atividade_data,
        a.horario_inicio,
        a.horario_fim,
        a.sala
      FROM Inscricao i
      JOIN Atividade a ON a.id = i.atividade_id
      WHERE i.participante_id = ?
      ORDER BY a.data ASC, a.horario_inicio ASC
    `, [participanteId]);
    return inscricoes;
  }

  static async verificarConflito(participanteId, atividadeId) {
    const [conflitos] = await conexao.execute(`
      SELECT a.titulo, a.horario_inicio, a.horario_fim, a.data
      FROM Inscricao i
      JOIN Atividade a ON a.id = i.atividade_id
      WHERE i.participante_id = ?
        AND a.data = (SELECT data FROM Atividade WHERE id = ?)
        AND a.horario_inicio < (SELECT horario_fim FROM Atividade WHERE id = ?)
        AND a.horario_fim   > (SELECT horario_inicio FROM Atividade WHERE id = ?)
    `, [participanteId, atividadeId, atividadeId, atividadeId]);
    return conflitos;
  }

  static async verificarDuplicada(participanteId, atividadeId) {
    const [existente] = await conexao.execute(
      "SELECT id FROM Inscricao WHERE participante_id = ? AND atividade_id = ?",
      [participanteId, atividadeId]
    );
    return existente.length > 0;
  }

  static async criar({ participanteId, atividadeId, status }) {
    const [resultado] = await conexao.execute(
      `INSERT INTO Inscricao (data_inscricao, status, presenca, participante_id, atividade_id)
       VALUES (CURDATE(), ?, 'Ausente', ?, ?)`,
      [status || "Confirmado", participanteId, atividadeId]
    );
    return resultado.insertId;
  }

  static async excluir(id) {
    const [resultado] = await conexao.execute(
      "DELETE FROM Inscricao WHERE id = ?",
      [id]
    );
    return resultado.affectedRows > 0;
  }
}

export default Inscricao;
