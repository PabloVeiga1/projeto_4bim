import conexao from "../config/database.js";

class Recuperar {
    static async alterarSenha({ email, novaSenhaHash }) {
        const [resultado] = await conexao.execute(`
            UPDATE usuarios
            SET senha = ?
            WHERE email = ?
        `, [novaSenhaHash, email]);

        return resultado.affectedRows > 0;
    }
}

export default Recuperar;