import { Router } from "express";
import {
  getTimeAndAction,
  getTimeAndActionFilters,
  refreshTimeAndAction,
} from "../services/timeAndAction.service.js";

const router = Router();

router.get("/", getTimeAndAction);
router.get("/filters", getTimeAndActionFilters);
router.post("/refresh", refreshTimeAndAction);

export default router;
