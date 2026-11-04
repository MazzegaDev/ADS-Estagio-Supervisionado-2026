import AgendamentoController from "../controller/agendamento.controller.js";
import AuthMiddleware from "../middleware/auth.middleware.js";
import express from "express";

const auth = new AuthMiddleware();
const ctrl = new AgendamentoController();
const router = express.Router();

router.post("/", auth.validarToken, (req, res) => ctrl.cadastrar(req, res));
router.get("/", auth.validarToken, (req, res) => ctrl.consultar(req, res));
router.get("/conflitos-dia", auth.validarToken, (req, res) => ctrl.consultarConflitosDoDia(req, res));
router.patch("/:id/status", auth.validarToken, (req, res) => ctrl.atualizarStatus(req, res));
router.get("/:id", auth.validarToken, (req, res) => ctrl.consultarPorId(req, res));
router.put("/", auth.validarToken, (req, res) => ctrl.atualizar(req, res));
router.delete("/:id", auth.validarToken, (req, res) => ctrl.deletar(req, res));

export default router;
