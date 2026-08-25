import Base from "./base.entity";

export default class AtendimentoProdutoEnt extends Base {
	ateProd_ateId;
	ateProd_prodId;
	ateProd_quantUtilizada;

	constructor(ateProd_ateId, ateProd_prodId, ateProd_quantUtilizada) {
		super();
		this.ateProd_ateId = ateProd_ateId;
		this.ateProd_prodId = ateProd_prodId;
		this.ateProd_quantUtilizada = ateProd_quantUtilizada;
	}

	getAteProdAteId() {
		return this.ateProd_ateId;
	}

	setAteProdAteId(ateProd_ateId) {
		this.ateProd_ateId = ateProd_ateId;
	}

	getAteProdProdId() {
		return this.ateProd_prodId;
	}

	setAteProdProdId(ateProd_prodId) {
		this.ateProd_prodId = ateProd_prodId;
	}

	getAteProdQuantUtilizada() {
		return this.ateProd_quantUtilizada;
	}

	setAteProdQuantUtilizada(ateProd_quantUtilizada) {
		this.ateProd_quantUtilizada = ateProd_quantUtilizada;
	}
}
