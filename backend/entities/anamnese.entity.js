import Base from "./base.entity.js";

export default class AnamneseEntity extends Base {
	#ana_id;
	#ana_queixaPrincipal;
	#ana_tempoProblema; // Quando foi a rimeira ocorrencia do problema
	#ana_statusProblema; // ESTAVEL, AUMENTANDO, DIMINUINDO
	#ana_historicoCrises;
	#ana_doencasAtuais;
	#ana_problemasEndocrinos;
	#ana_medicamentosEmUso;
	#ana_alergias;
	#ana_historicoFamiliar;
	#ana_observacoes;
	#pac_id; // A qual paciente pertence essa anamnese

	constructor(
		ana_id,
		ana_queixaPrincipal,
		ana_tempoProblema,
		ana_statusProblema,
		ana_historicoCrises,
		ana_doencasAtuais,
		ana_problemasEndocrinos,
		ana_medicamentoEmUso,
		ana_alergias,
		ana_historicoFamiliar,
		ana_observacoes,
		pac_id,
	) {
		super();
		this.#ana_id = ana_id;
		this.#ana_queixaPrincipal = ana_queixaPrincipal;
		this.#ana_tempoProblema = ana_tempoProblema;
		this.#ana_statusProblema = ana_statusProblema;
		this.#ana_historicoCrises = ana_historicoCrises;
		this.#ana_doencasAtuais = ana_doencasAtuais;
		this.#ana_problemasEndocrinos = ana_problemasEndocrinos;
		this.#ana_medicamentosEmUso = ana_medicamentoEmUso;
		this.#ana_alergias = ana_alergias;
		this.#ana_historicoFamiliar = ana_historicoFamiliar;
		this.#ana_observacoes = ana_observacoes;
		this.#pac_id = pac_id;
	}

	get ana_id() {
		return this.#ana_id;
	}

	set ana_id(ana_id) {
		this.#ana_id = ana_id;
	}

	get ana_queixaPrincipal() {
		return this.#ana_queixaPrincipal;
	}

	set ana_queixaPrincipal(ana_queixaPrincipal) {
		this.#ana_queixaPrincipal = ana_queixaPrincipal;
	}

	get ana_tempoProblema() {
		return this.#ana_tempoProblema;
	}

	set ana_tempoProblema(ana_tempoProblema) {
		this.#ana_tempoProblema = ana_tempoProblema;
	}

	get ana_statusProblema() {
		return this.#ana_statusProblema;
	}

	set ana_statusProblema(ana_statusProblema) {
		this.#ana_statusProblema = ana_statusProblema;
	}

	get ana_historicoCrises() {
		return this.#ana_historicoCrises;
	}

	set ana_historicoCrises(ana_historicoCrises) {
		this.#ana_historicoCrises = ana_historicoCrises;
	}

	get ana_doencasAtuais() {
		return this.#ana_doencasAtuais;
	}

	set ana_doencasAtuais(ana_doencasAtuais) {
		this.#ana_doencasAtuais = ana_doencasAtuais;
	}

	get ana_problemasEndocrinos() {
		return this.#ana_problemasEndocrinos;
	}

	set ana_problemasEndocrinos(ana_problemasEndocrinos) {
		this.#ana_problemasEndocrinos = ana_problemasEndocrinos;
	}

	get ana_medicamentosEmUso() {
		return this.#ana_medicamentosEmUso;
	}

	set ana_medicamentosEmUso(ana_medicamentosEmUso) {
		this.#ana_medicamentosEmUso = ana_medicamentosEmUso;
	}

	get ana_alergias() {
		return this.#ana_alergias;
	}

	set ana_alergias(ana_alergias) {
		this.#ana_alergias = ana_alergias;
	}

	get ana_historicoFamiliar() {
		return this.#ana_historicoFamiliar;
	}

	set ana_historicoFamiliar(ana_historicoFamiliar) {
		this.#ana_historicoFamiliar = ana_historicoFamiliar;
	}

	get ana_observacoes() {
		return this.#ana_observacoes;
	}

	set ana_observacoes(ana_observacoes) {
		this.#ana_observacoes = ana_observacoes;
	}

	get pac_id() {
		return this.#pac_id;
	}

	set pac_id(pac_id) {
		this.#pac_id = pac_id;
	}
}
