import express from "express";
import EvolucaoController from "../controller/evolucao.controller.js";
import AuthMiddleware from "../middleware/auth.middleware.js";
import multer from "multer";

const auth = new AuthMiddleware();
const ctrl = new EvolucaoController();
const router = express.Router();
const receberFotos = multer({
	storage: multer.memoryStorage(),
	limits: { files: 8, fileSize: 5 * 1024 * 1024 },
	fileFilter: (req, arquivo, callback) => {
		if (!["image/jpeg", "image/png", "image/webp"].includes(arquivo.mimetype)) {
			return callback(new Error("Formato de imagem inválido. Envie JPEG, PNG ou WEBP."));
		}
		return callback(null, true);
	},
}).fields([
	{ name: "antes", maxCount: 4 },
	{ name: "depois", maxCount: 4 },
]);

function processarUploadFotos(req, res, next) {
	receberFotos(req, res, (error) => {
		if (!error) return next();
		const status = error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
		return res.status(status).json({ msg: error.message || "Não foi possível receber as fotos." });
	});
}

router.post("/", auth.validarToken, (req, res) => ctrl.cadastrar(req, res));
router.get("/paciente/:id", auth.validarToken, (req, res) => ctrl.consultarPorPaciente(req, res));
router.post("/:id/fotos", auth.validarToken, processarUploadFotos, (req, res) =>
	ctrl.adicionarFotos(req, res),
);
router.get("/foto/:id", auth.validarToken, (req, res) => ctrl.obterFoto(req, res));
router.delete("/foto/:id", auth.validarToken, (req, res) => ctrl.deletarFoto(req, res));
router.put("/", auth.validarToken, (req, res) => ctrl.atualizar(req, res));
router.delete("/:id", auth.validarToken, (req, res) => ctrl.deletar(req, res));

export default router;
