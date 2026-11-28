
import Atividade from "../models/Atividade.js";

const TIPOS_VALIDOS = ["Palestra", "Minicurso"];

function validarAtividade(dados) {
    const obrigatorios = [
        "titulo", "tipo", "descricao", "carga_horaria", "vagas", "data",
        "horario_inicio", "horario_fim", "sala", "evento_id", "palestrante_id"
    ];

    const faltando = obrigatorios.filter(
        (campo) => dados[campo] === undefined || dados[campo] === null || dados[campo] === ""
    );

    if (faltando.length > 0) {
        return `Campos obrigatórios não informados: ${faltando.join(", ")}.`;
    }

    if (!TIPOS_VALIDOS.includes(dados.tipo)) {
        return `Tipo inválido. Use: ${TIPOS_VALIDOS.join(" ou ")}.`;
    }

    return null;
}

function tratarErroBanco(erro, res, mensagemPadrao) {
    if (erro.code === "ER_NO_REFERENCED_ROW_2") {
        return res.status(400).json({
            message: "Evento ou palestrante informado não existe.",
            erro: erro.message
        });
    }

    console.error(mensagemPadrao, erro);
    return res.status(500).json({
        message: mensagemPadrao,
        erro: erro.message
    });
}

class AtividadeController {
    static async listar(req, res) {
        try {
            const atividades = await Atividade.listar();
            return res.status(200).json(atividades);
        } catch (erro) {
            return res.status(500).json({
                message: "Erro ao listar atividades.",
                erro: erro.message
            });
        }
    }

    static async buscarPorId(req, res) {
        try {
            const atividade = await Atividade.buscarPorId(req.params.id);

            if (!atividade) {
                return res.status(404).json({
                    message: "Atividade não encontrada."
                });
            }

            return res.status(200).json(atividade);
        } catch (erro) {
            return res.status(500).json({
                message: "Erro ao buscar atividade.",
                erro: erro.message
            });
        }
    }

    static async criar(req, res) {
        try {
            const mensagemErro = validarAtividade(req.body);

            if (mensagemErro) {
                return res.status(400).json({ message: mensagemErro });
            }

            const id = await Atividade.criar(req.body);

            return res.status(201).json({
                message: "Atividade cadastrada com sucesso!",
                id
            });
        } catch (erro) {
            return tratarErroBanco(erro, res, "Erro ao cadastrar atividade.");
        }
    }

    static async atualizar(req, res) {
        try {
            const atividade = await Atividade.buscarPorId(req.params.id);

            if (!atividade) {
                return res.status(404).json({
                    message: "Atividade não encontrada."
                });
            }

            const mensagemErro = validarAtividade(req.body);

            if (mensagemErro) {
                return res.status(400).json({ message: mensagemErro });
            }

            await Atividade.atualizar(req.params.id, req.body);

            return res.status(200).json({
                message: "Atividade atualizada com sucesso!"
            });
        } catch (erro) {
            return tratarErroBanco(erro, res, "Erro ao atualizar atividade.");
        }
    }

    static async excluir(req, res) {
        try {
            const atividade = await Atividade.buscarPorId(req.params.id);

            if (!atividade) {
                return res.status(404).json({
                    message: "Atividade não encontrada."
                });
            }

            await Atividade.excluir(req.params.id);

            return res.status(200).json({
                message: "Atividade excluída com sucesso!"
            });
        } catch (erro) {
            return res.status(500).json({
                message: "Erro ao excluir atividade.",
                erro: erro.message
            });
        }
    }
}

export default AtividadeController;
