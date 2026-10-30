import ReceitaFinanceiraController from "../controller/receitaFinanceira.controller.js";
import AuthMiddleware from "../middleware/auth.middleware.js";
import express from "express";

const auth = new AuthMiddleware();
const ctrl = new ReceitaFinanceiraController();
const router = express.Router();

router.post("/", auth.validarToken, (req, res) => ctrl.cadastrar(req, res));
router.get("/", auth.validarToken, (req, res) => ctrl.consultar(req, res));
router.get("/atendimentos-realizados", auth.validarToken, (req, res) =>
	ctrl.consultarAtendimentosRealizados(req, res),
);
router.get("/atendimento/:idAtendimento", auth.validarToken, (req, res) =>
	ctrl.consultarPorAtendimento(req, res),
);
router.get("/:id", auth.validarToken, (req, res) => ctrl.consultarPorId(req, res));
router.put("/", auth.validarToken, (req, res) => ctrl.atualizar(req, res));
router.delete("/:id", auth.validarToken, (req, res) => ctrl.deletar(req, res));

export default router;
