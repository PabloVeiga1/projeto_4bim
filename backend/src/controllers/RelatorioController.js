import Relatorio from "../models/Relatorio.js";

class RelatorioController {
  static async listarPorParticipante(req, res) {
    try {
      const dados = await Relatorio.participantesComInscricoes();
      return res.status(200).json(dados);
    } catch (erro) {
      console.error("Erro ao gerar relatório de participantes:", erro);
      return res.status(500).json({
        message: "Erro ao gerar relatório de participantes.",
        erro: erro.message
      });
    }
  }

  static async listarPorAtividade(req, res) {
    try {
      const dados = await Relatorio.atividadesComInscricoes();
      return res.status(200).json(dados);
    } catch (erro) {
      console.error("Erro ao gerar relatório de atividades:", erro);
      return res.status(500).json({
        message: "Erro ao gerar relatório de atividades.",
        erro: erro.message
      });
    }
  }
}

export default RelatorioController;
