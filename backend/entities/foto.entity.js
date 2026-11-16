import Base from "./base.entity.js";

export default class FotoEntity extends Base {
	#foto_id;
	#foto_caminho;
	#descricao;
	#legenda;
	#foto_tipo; //ANTES DEPOIS
	#prog_id;

	constructor(foto_id, foto_caminho, foto_tipo, prog_id, descricao = null, legenda = null) {
		super();
		this.#foto_id = foto_id;
		this.#foto_caminho = foto_caminho;
		this.#descricao = descricao;
		this.#legenda = legenda;
		this.#foto_tipo = foto_tipo;
		this.#prog_id = prog_id;
	}

	get foto_id() {
		return this.#foto_id;
	}

	set foto_id(foto_id) {
		this.#foto_id = foto_id;
	}

	get foto_caminho() {
		return this.#foto_caminho;
	}

	set foto_caminho(foto_caminho) {
		this.#foto_caminho = foto_caminho;
	}

	get descricao() {
		return this.#descricao;
	}

	set descricao(descricao) {
		this.#descricao = descricao;
	}

	get foto_descricao() {
		return this.#descricao;
	}

	set foto_descricao(descricao) {
		this.#descricao = descricao;
	}

	get legenda() {
		return this.#legenda;
	}

	set legenda(legenda) {
		this.#legenda = legenda;
	}

	get foto_tipo() {
		return this.#foto_tipo;
	}

	set foto_tipo(foto_tipo) {
		this.#foto_tipo = foto_tipo;
	}

	get prog_id() {
		return this.#prog_id;
	}

	set prog_id(prog_id) {
		this.#prog_id = prog_id;
	}

	static toMap(row) {
		return new FotoEntity(
			row["foto_id"] ?? row["id"],
			row["foto_caminho"] ?? row["caminho"],
			row["foto_tipo"] ?? row["tipo"],
			row["prog_id"] ?? row["id_progressao"],
			row["foto_descricao"] ?? row["descricao"] ?? null,
			row["foto_legenda"] ?? row["legenda"] ?? null,
		);
	}

	validar() {
		return (
			typeof this.#foto_caminho === "string" &&
			this.#foto_caminho.trim().length > 0 &&
			typeof this.#foto_tipo === "string" &&
			this.#foto_tipo.trim().length > 0 &&
			Number.isInteger(Number(this.#prog_id)) &&
			Number(this.#prog_id) > 0
		);
	}
}
