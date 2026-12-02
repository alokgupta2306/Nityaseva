import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";
import { getNearbyHelpers, getHelperDetails } from "../controllers/searchController.js";

const router = Router();

router.use(protect, requireRole("family"));

router.get("/nearby", getNearbyHelpers);
router.get("/:id", getHelperDetails);

export default router;