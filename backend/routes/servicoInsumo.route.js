import express from "express";

import AuthMiddleware from "../middleware/auth.middleware.js";
import ServicoInsumoController from "../controller/servicoInsumo.controller.js";

const auth = new AuthMiddleware();
const router = express.Router();
const ctrl = new ServicoInsumoController();

router.get("/", auth.validarToken, (req, res) => {
	ctrl.listarServicoInsumo(req, res);
});

export default router;
