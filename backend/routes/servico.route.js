import express from "express";
import ServicoController from "../controller/servico.controller.js";
import AuthMiddleware from "../middleware/auth.middleware.js";

const router = express.Router();

const auth = new AuthMiddleware();
const ctrl = new ServicoController();

router.post("/", auth.validarToken, (req, res) => {
	ctrl.cadastrar(req, res);
});

router.get("/", auth.validarToken, (req, res) => {
	ctrl.consultar(req, res);
});

router.get("/relatorio", auth.validarToken, (req, res) => {
	ctrl.consultarRelatorio(req, res);
});

router.get("/:id", auth.validarToken, (req, res) => {
	ctrl.consultarPorId(req, res);
});

router.get("/:id/agendamentos", auth.validarToken, (req, res) => {
	ctrl.consultarAgendamentos(req, res);
});

router.put("/", auth.validarToken, (req, res) => {
	ctrl.atualizar(req, res);
});

router.delete("/:id", auth.validarToken, (req, res) => {
	ctrl.deletar(req, res);
});

export default router;
