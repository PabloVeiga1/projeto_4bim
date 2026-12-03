import { Router } from "express";
import RelatorioController from "../controllers/RelatorioController.js";

const router = Router();

router.get("/participantes", RelatorioController.listarPorParticipante);
router.get("/atividades", RelatorioController.listarPorAtividade);

export default router;
