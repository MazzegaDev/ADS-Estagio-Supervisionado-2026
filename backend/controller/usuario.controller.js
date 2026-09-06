import UsuarioRepository from "../repositories/usuario.repository.js";
import UsuarioEntity from "../entities/usuario.entity.js";

export default class UsuarioController {
    #repo;
    constructor() {
        this.#repo = new UsuarioRepository();
    }

    async cadastrar(req, res) {
        try {
            const body = req.body;

            const entidade = new UsuarioEntity(0, body.usu_email, body.usu_senha, body.usu_perfil);

            if (!entidade.validar()) {
                return res.status(400).json({ msg: "Parâmetros incorretos ou faltando." });
            }

            await this.#repo.gravar(entidade);
            return res.status(201).json({ msg: "Usuário cadastrado com sucesso" });
        } catch (error) {
            console.log(error);
            if (error.statusCode) {
                return res.status(error.statusCode).json({
                    msg: error.message,
                });
            }

            return res.status(500).json({ msg: "Erro interno no servidor" });
        }
    }

    async consultar(req, res) {
        try {
            const lista = await this.#repo.listar();
            return res.status(200).json(lista);
        } catch (error) {
            console.log(error);
            if (error.statusCode) {
                return res.status(error.statusCode).json({
                    msg: error.message,
                });
            }

            return res.status(500).json({ msg: "Erro interno no servidor" });
        }
    }

    async consultarPorId(req, res) {
        try {
            const { id } = req.params;
            const item = await this.#repo.obter(id);
            if (!item) return res.status(404).json({ msg: "Registro não encontrado" });

            return res.status(200).json(item);
        } catch (error) {
            console.log(error);
            if (error.statusCode) {
                return res.status(error.statusCode).json({
                    msg: error.message,
                });
            }

            return res.status(500).json({ msg: "Erro interno no servidor" });
        }
    }

    async atualizar(req, res) {
        try {
            const body = req.body;
            const entidade = new UsuarioEntity(body.usu_id, body.usu_email, body.usu_senha, body.usu_perfil);

            if (!entidade.validar() || !body.usu_id) {
                return res.status(400).json({ msg: "Dados inválidos para atualização." });
            }

            await this.#repo.atualizar(entidade);
            return res.status(200).json({ msg: "Dados atualizados com sucesso" });
        } catch (error) {
            console.log(error);
            if (error.statusCode) {
                return res.status(error.statusCode).json({
                    msg: error.message,
                });
            }

            return res.status(500).json({ msg: "Erro interno no servidor" });
        }
    }

    async deletar(req, res) {
        try {
            const { id } = req.params;

            const excluido = await this.#repo.excluir(id);
            if (!excluido) return res.status(404).json({ msg: "Registro não encontrado" });

            return res.status(200).json({ msg: "Registro deletado" });
        } catch (error) {
            console.log(error);
            if (error.statusCode) {
                return res.status(error.statusCode).json({
                    msg: error.message,
                });
            }

            return res.status(500).json({ msg: "Erro interno no servidor" });
        }
    }
}