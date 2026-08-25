import Base from "./base.entity";

export default class FotoEnt extends Base {
	#foto_id;
	#foto_caminhoArquivo;
	#foto_tipo; //Antes, Depois
	#prog_id;

	constructor(foto_id, foto_caminhoArquivo, foto_tipo, prog_id) {
		super();
		this.#foto_id = foto_id;
		this.#foto_caminhoArquivo = foto_caminhoArquivo;
		this.#foto_tipo = foto_tipo;
		this.#prog_id = prog_id;
	}

	getFotoId() {
		return this.#foto_id;
	}

	setFotoId(foto_id) {
		this.#foto_id = foto_id;
	}

	getFotoCaminhoArquivo() {
		return this.#foto_caminhoArquivo;
	}

	setFotoCaminhoArquivo(foto_caminhoArquivo) {
		this.#foto_caminhoArquivo = foto_caminhoArquivo;
	}

	getFotoTipo() {
		return this.#foto_tipo;
	}

	setFotoTipo(foto_tipo) {
		this.#foto_tipo = foto_tipo;
	}

	getProgId() {
		return this.#prog_id;
	}

	setProgId(prog_id) {
		this.#prog_id = prog_id;
	}
}
