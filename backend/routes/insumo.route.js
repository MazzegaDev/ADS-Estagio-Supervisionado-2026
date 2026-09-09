import InsumoController from "../controller/insumo.controller.js";
import express from "express";

const ctrl = new InsumoController();
const router = express.Router();

router.post("/", (req, res) => {
	ctrl.cadastrar(req, res);
});

router.get("/", (req, res) => {
	ctrl.consultar(req, res);
});

router.get("/nome/:nome", (req, res) => {
	ctrl.consultarPorNome(req, res);
});

router.get("/:id", (req, res) => {
	ctrl.consultarPorId(req, res);
});

router.put("/", (req, res) => {
	ctrl.atualizar(req, res);
});

router.delete("/:id", (req, res) => {
	ctrl.deletar(req, res);
});

router.post("/registrarConsumo", (req, res) => {
	ctrl.registrarConsumo(req, res);
});

export default router;
