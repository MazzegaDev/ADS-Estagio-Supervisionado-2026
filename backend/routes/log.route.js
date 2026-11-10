import LogController from "../controller/log.controller.js";
import AuthMiddleware from "../middleware/auth.middleware.js";
import express from "express";

const auth = new AuthMiddleware();
const ctrl = new LogController();
const router = express.Router();

router.get("/opcoes", auth.validarToken, (req, res) => ctrl.obterOpcoesFiltros(req, res));
router.get("/exportar", auth.validarToken, (req, res) => ctrl.exportarCsv(req, res));
router.get("/", auth.validarToken, (req, res) => ctrl.listar(req, res));
router.get("/:id", auth.validarToken, (req, res) => ctrl.obterPorId(req, res));

export default router;
