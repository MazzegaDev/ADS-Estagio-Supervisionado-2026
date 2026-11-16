import Database from "../database/db.js";
import FotoEntity from "../entities/foto.entity.js";
import ProgressaoEntity from "../entities/progressao.entity.js";

export default class EvolucaoRepository {
	#db;

	constructor(db = new Database()) {
		this.#db = db;
	}

	async gravar(entidade) {
		const sql = `
			INSERT INTO progressao (data, descricao, id_paciente, id_profissional, id_atendimento)
			VALUES (?, ?, ?, ?, ?)
		`;
		return await this.#db.ExecutaComandoLastInserted(sql, [
			entidade.data,
			entidade.prog_descricao.trim(),
			entidade.pac_id,
			entidade.pro_id,
			entidade.ate_id,
		]);
	}

	async listarPorPaciente(idPaciente) {
		const sql = `
			SELECT
				pg.id AS prog_id,
				pg.data,
				pg.descricao AS prog_descricao,
				pg.id_paciente AS pac_id,
				pg.id_profissional AS pro_id,
				pg.id_atendimento AS ate_id,
				pro.nome AS pro_nome
			FROM progressao pg
			LEFT JOIN profissional pro ON pro.id = pg.id_profissional
			WHERE pg.id_paciente = ?
			ORDER BY pg.data DESC, pg.id DESC
		`;
		const rows = await this.#db.ExecutaComando(sql, [idPaciente]);
		const evolucoes = rows.map((row) => ProgressaoEntity.toMap(row));
		if (evolucoes.length === 0) return evolucoes;

		const placeholders = evolucoes.map(() => "?").join(", ");
		const fotos = await this.#db.ExecutaComando(
			`
				SELECT id AS foto_id, caminho AS foto_caminho, descricao, legenda AS foto_legenda,
					tipo AS foto_tipo, id_progressao AS prog_id
				FROM foto
				WHERE id_progressao IN (${placeholders})
				ORDER BY id
			`,
			evolucoes.map((evolucao) => evolucao.prog_id),
		);
		const fotosPorEvolucao = new Map(evolucoes.map((evolucao) => [String(evolucao.prog_id), []]));
		for (const row of fotos) {
			const foto = FotoEntity.toMap(row);
			fotosPorEvolucao.get(String(foto.prog_id))?.push(foto);
		}
		for (const evolucao of evolucoes) {
			evolucao.fotos = fotosPorEvolucao.get(String(evolucao.prog_id));
		}

		return evolucoes;
	}

	async obterPorId(id) {
		const sql = `
			SELECT
				pg.id AS prog_id,
				pg.data,
				pg.descricao AS prog_descricao,
				pg.id_paciente AS pac_id,
				pg.id_profissional AS pro_id,
				pg.id_atendimento AS ate_id,
				pro.nome AS pro_nome
			FROM progressao pg
			LEFT JOIN profissional pro ON pro.id = pg.id_profissional
			WHERE pg.id = ?
		`;
		const rows = await this.#db.ExecutaComando(sql, [id]);
		return rows.length > 0 ? ProgressaoEntity.toMap(rows[0]) : null;
	}

	async atualizar(entidade) {
		const atualizado = await this.#db.ExecutaComandoNonQuery(
			"UPDATE progressao SET data = ?, descricao = ?, id_profissional = ? WHERE id = ?",
			[entidade.data, entidade.prog_descricao.trim(), entidade.pro_id, entidade.prog_id],
		);
		if (atualizado) return true;
		return Boolean(await this.obterPorId(entidade.prog_id));
	}

	async excluir(id) {
		return await this.#db.ExecutaComandoNonQuery("DELETE FROM progressao WHERE id = ?", [id]);
	}

	async registrarFotos(fotos) {
		return await this.#db.ExecutaTransacao(async () => {
			const inseridas = [];
			for (const foto of fotos) {
				const id = await this.#db.ExecutaComandoLastInserted(
					"INSERT INTO foto (caminho, descricao, legenda, tipo, id_progressao) VALUES (?, ?, ?, ?, ?)",
					[foto.foto_caminho, foto.descricao, foto.legenda, foto.foto_tipo, foto.prog_id],
				);
				if (!id) throw new Error("Não foi possível registrar uma foto da evolução.");
				inseridas.push(id);
			}
			return inseridas;
		});
	}

	async listarFotosPorEvolucao(idEvolucao) {
		const rows = await this.#db.ExecutaComando(
			`
				SELECT id AS foto_id, caminho AS foto_caminho, descricao, legenda AS foto_legenda,
					tipo AS foto_tipo, id_progressao AS prog_id
				FROM foto
				WHERE id_progressao = ?
				ORDER BY id
			`,
			[idEvolucao],
		);
		return rows.map((row) => FotoEntity.toMap(row));
	}

	async obterFotoPorId(id) {
		const rows = await this.#db.ExecutaComando(
			`
				SELECT id AS foto_id, caminho AS foto_caminho, descricao, legenda AS foto_legenda,
					tipo AS foto_tipo, id_progressao AS prog_id
				FROM foto
				WHERE id = ?
			`,
			[id],
		);
		return rows.length > 0 ? FotoEntity.toMap(rows[0]) : null;
	}

	async excluirFoto(id) {
		return await this.#db.ExecutaComandoNonQuery("DELETE FROM foto WHERE id = ?", [id]);
	}
}
