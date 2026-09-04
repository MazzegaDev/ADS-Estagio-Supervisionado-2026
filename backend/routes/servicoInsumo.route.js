import express from "express";

import ServicoInsumoController from "../controller/servicoInsumo.controller.js";

const router = express.Router();
const ctrl = new ServicoInsumoController();

router.get("/", (req, res) => {
	ctrl.listarServicoInsumo(req, res);
});

export default router;
