import { Router } from "express";
import InscricaoController from "../controllers/InscricaoController.js";

const router = Router();

router.get("/", InscricaoController.listar);
router.post("/", InscricaoController.criar);
router.delete("/:id", InscricaoController.excluir);

export default router;
