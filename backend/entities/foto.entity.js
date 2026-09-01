import Base from "./base.entity.js";

export default class FotoEntity extends Base {
	#foto_id;
	#foto_caminho;
	#foto_tipo; //ANTES DEPOIS
	#prog_id;

	constructor(foto_id, foto_caminho, foto_tipo, prog_id) {
		super();
		this.#foto_id = foto_id;
		this.#foto_caminho = foto_caminho;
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
}
