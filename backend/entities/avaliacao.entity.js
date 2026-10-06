import Base from "./base.entity.js";

export default class AvaliacaoEntity extends Base {
    #ava_id;
    #ava_dataAvaliacao;
    #ava_queixa;
    #ava_resultado;
    #ava_id_agendamento;

    constructor(ava_id, ava_dataAvaliacao, ava_queixa, ava_resultado, ava_id_agendamento) {
        super();
        this.#ava_id = ava_id;
        this.#ava_dataAvaliacao = ava_dataAvaliacao;
        this.#ava_queixa = ava_queixa;
        this.#ava_resultado = ava_resultado;
        this.#ava_id_agendamento = ava_id_agendamento;
    }

    get ava_id() { return this.#ava_id; }
    set ava_id(ava_id) { this.#ava_id = ava_id; }

    get ava_dataAvaliacao() { return this.#ava_dataAvaliacao; }
    set ava_dataAvaliacao(ava_dataAvaliacao) { this.#ava_dataAvaliacao = ava_dataAvaliacao; }

    get ava_queixa() { return this.#ava_queixa; }
    set ava_queixa(ava_queixa) { this.#ava_queixa = ava_queixa; }

    get ava_resultado() { return this.#ava_resultado; }
    set ava_resultado(ava_resultado) { this.#ava_resultado = ava_resultado; }

    get ava_id_agendamento() { return this.#ava_id_agendamento; }
    set ava_id_agendamento(ava_id_agendamento) { this.#ava_id_agendamento = ava_id_agendamento; }

    static toMap(row) {
        return new AvaliacaoEntity(
            row["id"], 
            row["dataAvaliacao"], 
            row["queixa"], 
            row["resultado"], 
            row["id_agendamento"]
        );
    }

    validar() {
        return this.#ava_dataAvaliacao && this.#ava_id_agendamento > 0;
    }
}