import Inscricao from "../models/Inscricao.js";
import Atividade from "../models/Atividade.js";

class InscricaoController {
  static async listar(req, res) {
    try {
      const inscricoes = await Inscricao.listar();
      return res.status(200).json(inscricoes);
    } catch (erro) {
      console.error("Erro ao listar inscrições:", erro);
      return res.status(500).json({
        message: "Erro ao listar inscrições.",
        erro: erro.message
      });
    }
  }

  static async criar(req, res) {
    try {
      const { participante_id, atividade_id } = req.body;

      if (!participante_id || !atividade_id) {
        return res.status(400).json({
          message: "Informe o participante e a atividade."
        });
      }

      // Verificar se a atividade existe e tem vagas
      const atividade = await Atividade.buscarPorId(atividade_id);
      if (!atividade) {
        return res.status(404).json({
          message: "Atividade não encontrada."
        });
      }

      // Verificar inscrição duplicada
      const duplicada = await Inscricao.verificarDuplicada(participante_id, atividade_id);
      if (duplicada) {
        return res.status(409).json({
          message: "Este participante já está inscrito nesta atividade."
        });
      }

      // Verificar conflito de horário
      const conflitos = await Inscricao.verificarConflito(participante_id, atividade_id);
      if (conflitos.length > 0) {
        const conflito = conflitos[0];
        return res.status(409).json({
          message: `Conflito de horário com a atividade "${conflito.titulo}" (${conflito.horario_inicio} – ${conflito.horario_fim}).`
        });
      }

      const id = await Inscricao.criar({
        participanteId: participante_id,
        atividadeId: atividade_id,
        status: "Confirmado"
      });

      return res.status(201).json({
        message: "Inscrição realizada com sucesso!",
        id
      });
    } catch (erro) {
      if (erro.code === "ER_NO_REFERENCED_ROW_2") {
        return res.status(400).json({
          message: "Participante ou atividade informado não existe."
        });
      }
      console.error("Erro ao criar inscrição:", erro);
      return res.status(500).json({
        message: "Erro ao criar inscrição.",
        erro: erro.message
      });
    }
  }

  static async excluir(req, res) {
    try {
      const inscricao = await Inscricao.buscarPorId(req.params.id);
      if (!inscricao) {
        return res.status(404).json({
          message: "Inscrição não encontrada."
        });
      }

      await Inscricao.excluir(req.params.id);
      return res.status(200).json({
        message: "Inscrição cancelada com sucesso!"
      });
    } catch (erro) {
      console.error("Erro ao excluir inscrição:", erro);
      return res.status(500).json({
        message: "Erro ao excluir inscrição.",
        erro: erro.message
      });
    }
  }
}

export default InscricaoController;
