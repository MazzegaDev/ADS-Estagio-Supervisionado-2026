import LogController from "../controller/log.controller.js";
import AuthMiddleware from "../middleware/auth.middleware.js";
import express from "express";

const auth = new AuthMiddleware();
const ctrl = new LogController();
const router = express.Router();

router.get("/opcoes", auth.validarAdmin, (req, res) => ctrl.obterOpcoesFiltros(req, res));
router.get("/exportar", auth.validarAdmin, (req, res) => ctrl.exportarCsv(req, res));
router.get("/", auth.validarAdmin, (req, res) => ctrl.listar(req, res));
router.get("/:id", auth.validarAdmin, (req, res) => ctrl.obterPorId(req, res));

export default router;
