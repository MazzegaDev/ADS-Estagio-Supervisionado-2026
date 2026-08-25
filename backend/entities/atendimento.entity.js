import Base from "./base.entity";

export default class AtendimentoEnt extends Base {
	#ate_id;
	#ate_dataHoraInicio;
	#ate_dataHoraFim;
	#ate_observacoes;

	#agen_id;
	#pac_id;
	#prof_id;

	constructor(
		ate_id,
		ate_dataHoraInicio,
		ate_dataHoraFim,
		ate_observacoes,
		agen_id,
		pac_id,
		prof_id,
	) {
		super();
		this.#ate_id = ate_id;
		this.#ate_dataHoraInicio = ate_dataHoraInicio;
		this.#ate_dataHoraFim = ate_dataHoraFim;
		this.#ate_observacoes = ate_observacoes;
		this.#agen_id = agen_id;
		this.#pac_id = pac_id;
		this.#prof_id = prof_id;
	}

	get ate_id() {
		return this.#ate_id;
	}
	set ate_id(ate_id) {
		this.#ate_id = ate_id;
	}

	get ate_dataHoraInicio() {
		return this.#ate_dataHoraInicio;
	}
	set ate_dataHoraInicio(ate_dataHoraInicio) {
		this.#ate_dataHoraInicio = ate_dataHoraInicio;
	}

	get ate_dataHoraFim() {
		return this.#ate_dataHoraFim;
	}
	set ate_dataHoraFim(ate_dataHoraFim) {
		this.#ate_dataHoraFim = ate_dataHoraFim;
	}

	get ate_observacoes() {
		return this.#ate_observacoes;
	}
	set ate_observacoes(ate_observacoes) {
		this.#ate_observacoes = ate_observacoes;
	}

	get agen_id() {
		return this.#agen_id;
	}
	set agen_id(agen_id) {
		this.#agen_id = agen_id;
	}

	get pac_id() {
		return this.#pac_id;
	}
	set pac_id(pac_id) {
		this.#pac_id = pac_id;
	}

	get prof_id() {
		return this.#prof_id;
	}
	set prof_id(prof_id) {
		this.#prof_id = prof_id;
	}
}
