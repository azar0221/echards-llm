import { Router } from "express";
import { analyzeEChartsController } from "../controllers/analyzeController";

const router = Router();

router.post("/", analyzeEChartsController);

export default router;
