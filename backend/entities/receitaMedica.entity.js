import Base from "./base.entity";

export default class ReceitaMedica extends Base{
   #reme_id
   #reme_observacoes
   #ate_id
   constructor(reme_id, reme_observacoes, ate_id){
      super();
      this.#reme_id = reme_id
      this.#reme_observacoes = reme_observacoes
      this.#ate_id = ate_id
   }

   get reme_id() {
      return this.#reme_id;
   }

   set reme_id(reme_id) {
      this.#reme_id = reme_id;
   }

   get reme_observacoes() {
      return this.#reme_observacoes;
   }

   set reme_observacoes(reme_observacoes) {
      this.#reme_observacoes = reme_observacoes;
   }

   get ate_id() {
      return this.#ate_id;
   }

   set ate_id(ate_id) {
      this.#ate_id = ate_id;
   }
}