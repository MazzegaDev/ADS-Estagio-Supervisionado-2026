import Base from "./base.entity";

export default class AgendamentoEnt extends Base {
	#agen_id;
	#agen_diaAgendamento;
	#agen_horaAgendamento;
	#agen_status; //Agendado, EmAvaliacao, Finalizado, Cancelado

	constructor(agen_id, agen_diaAgendamento, agen_horaAgendamento, agen_status) {
		super();
		this.#agen_id = agen_id;
		this.#agen_diaAgendamento = agen_diaAgendamento;
		this.#agen_horaAgendamento = agen_horaAgendamento;
		this.#agen_status = agen_status;
	}

	get agen_id() {
		return this.#agen_id;
	}

	get agen_diaAgendamento() {
		return this.#agen_diaAgendamento;
	}

	get agen_horaAgendamento() {
		return this.#agen_horaAgendamento;
	}

	get agen_status() {
		return this.#agen_status;
	}

	set agen_id(agen_id) {
		this.#agen_id = agen_id;
	}

	set agen_diaAgendamento(agen_diaAgendamento) {
		this.#agen_diaAgendamento = agen_diaAgendamento;
	}

	set agen_horaAgendamento(agen_horaAgendamento) {
		this.#agen_horaAgendamento = agen_horaAgendamento;
	}

	set agen_status(agen_status) {
		this.#agen_status = agen_status;
	}
}
