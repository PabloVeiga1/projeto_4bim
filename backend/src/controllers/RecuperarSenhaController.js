import bcrypt from "bcrypt";
import Recuperar from "../models/Recuperar.js";
import Usuario from "../models/Usuario.js";

export default class RecuperarSenhaController {
    static async alterarSenha(req, res) {
        try {
            const { email, novaSenha } = req.body;
            if (!email || !novaSenha) {
                return res.status(400).json({ message: "Informe o e-mail e a nova senha." });
            }
            if (novaSenha.length < 8) {
                return res.status(400).json({ message: "A nova senha deve ter no mínimo 8 caracteres." });
            }
            const emailLimpo = email.trim().toLowerCase();
            if (!(await Usuario.buscarPorEmail(emailLimpo))) {
                return res.status(404).json({ message: "Usuário não encontrado." });
            }
            const novaSenhaHash = await bcrypt.hash(novaSenha, 10);
            const alterada = await Recuperar.alterarSenha({ email: emailLimpo, novaSenhaHash });
            if (!alterada) {
                return res.status(404).json({ message: "Não foi possível alterar a senha." });
            }
            return res.status(200).json({ message: `Senha de ${emailLimpo} alterada com sucesso!` });
        } catch (error) {
            console.error("Erro ao alterar senha:", error);
            return res.status(500).json({ message: "Erro interno ao alterar a senha." });
        }
    }
}
