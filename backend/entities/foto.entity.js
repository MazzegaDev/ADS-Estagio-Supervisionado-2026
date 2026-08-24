import Base from "./base.entity";

export default class FotoEnt extends Base {
	#foto_id;
	#foto_tipo; //Antes, Depois
	#foto_caminho;
	#foto_data;

	#pac_id; //Paciente dessa foto
	#prog_id; //Ficha de proguessao dessa foto
	constructor(foto_id, foto_tipo, foto_caminho, foto_data, pac_id, prog_id) {
		super();
		this.#foto_id = foto_id;
		this.#foto_tipo = foto_tipo;
		this.#foto_caminho = foto_caminho;
		this.#foto_data = foto_data;
		this.#pac_id = pac_id;
		this.#prog_id = prog_id;
	}

	get foto_id() {
		return this.#foto_id;
	}
	set foto_id(foto_id) {
		this.#foto_id = foto_id;
	}

	get foto_tipo() {
		return this.#foto_tipo;
	}
	set foto_tipo(foto_tipo) {
		this.#foto_tipo = foto_tipo;
	}

	get foto_caminho() {
		return this.#foto_caminho;
	}
	set foto_caminho(foto_caminho) {
		this.#foto_caminho = foto_caminho;
	}

	get foto_data() {
		return this.#foto_data;
	}
	set foto_data(foto_data) {
		this.#foto_data = foto_data;
	}

	get pac_id() {
		return this.#pac_id;
	}
	set pac_id(pac_id) {
		this.#pac_id = pac_id;
	}

	get prog_id() {
		return this.#prog_id;
	}
	set prog_id(prog_id) {
		this.#prog_id = prog_id;
	}
}
