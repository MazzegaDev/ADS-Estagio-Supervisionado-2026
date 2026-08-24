import Base from "./base.entity";

export default class AnamneseEnt extends Base {
	#anam_id;
	#anam_queixaPrincipal;
	#anam_historicoSaude;

	#pac_id;

	constructor(anam_id, anam_queixaPrincipal, anam_historicoSaude, pac_id) {
		super();
		this.#anam_id = anam_id;
		this.#anam_queixaPrincipal = anam_queixaPrincipal;
		this.#anam_historicoSaude = anam_historicoSaude;
		this.#pac_id = pac_id;
	}

	get anam_id() {
		return this.#anam_id;
	}
	set anam_id(anam_id) {
		this.#anam_id = anam_id;
	}

	get anam_queixaPrincipal() {
		return this.#anam_queixaPrincipal;
	}
	set anam_queixaPrincipal(anam_queixaPrincipal) {
		this.#anam_queixaPrincipal = anam_queixaPrincipal;
	}

	get anam_historicoSaude() {
		return this.#anam_historicoSaude;
	}
	set anam_historicoSaude(anam_historicoSaude) {
		this.#anam_historicoSaude = anam_historicoSaude;
	}

	get pac_id() {
		return this.#pac_id;
	}
	set pac_id(pac_id) {
		this.#pac_id = pac_id;
	}
}
