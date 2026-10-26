import Base from "./base.entity.js";

export default class AtendimentoEntity extends Base {
	#ate_id;
	#ate_horarioInicio;
	#ate_horarioFim;
	#ate_data;
	#ate_observacoes;
	#ate_status;
	#ate_tipo; //CONSULTA, RETORNO

	#age_id;
	#tra_id;
	#ava_id;
	constructor(
		ate_id,
		ate_horarioInicio,
		ate_horarioFim,
		ate_observacoes,
		ate_data,
		ate_tipo,
		ate_status,
		age_id,
		tra_id,
		ava_id = null,
	) {
		super();
		this.#ate_id = ate_id;
		this.#ate_horarioInicio = ate_horarioInicio;
		this.#ate_horarioFim = ate_horarioFim;
		this.#ate_data = ate_data;
		this.#ate_status = ate_status;
		this.#ate_observacoes = ate_observacoes;
		this.#ate_tipo = ate_tipo;
		this.#age_id = age_id;
		this.#tra_id = tra_id;
		this.#ava_id = ava_id;
	}

	get ate_status() {
		return this.#ate_status;
	}

	set ate_status(ate_status) {
		this.#ate_status = ate_status;
	}

	get ate_data() {
		return this.#ate_data;
	}

	set ate_data(ate_data) {
		this.#ate_data = ate_data;
	}

	get tra_id() {
		return this.#tra_id;
	}

	set tra_id(tra_id) {
		this.#tra_id = tra_id;
	}

	get ate_id() {
		return this.#ate_id;
	}

	set ate_id(ate_id) {
		this.#ate_id = ate_id;
	}

	get ate_horarioInicio() {
		return this.#ate_horarioInicio;
	}

	set ate_horarioInicio(ate_horarioInicio) {
		this.#ate_horarioInicio = ate_horarioInicio;
	}

	get ate_horarioFim() {
		return this.#ate_horarioFim;
	}

	set ate_horarioFim(ate_horarioFim) {
		this.#ate_horarioFim = ate_horarioFim;
	}

	get ate_observacoes() {
		return this.#ate_observacoes;
	}

	set ate_observacoes(ate_observacoes) {
		this.#ate_observacoes = ate_observacoes;
	}

	get ate_tipo() {
		return this.#ate_tipo;
	}

	set ate_tipo(ate_tipo) {
		this.#ate_tipo = ate_tipo;
	}

	get age_id() {
		return this.#age_id;
	}

	set age_id(age_id) {
		this.#age_id = age_id;
	}

	get ava_id() {
		return this.#ava_id;
	}

	set ava_id(ava_id) {
		this.#ava_id = ava_id;
	}
}
