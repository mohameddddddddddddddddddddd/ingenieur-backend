import { Router } from "express";
import * as ctrl from "../controllers/user.controller.js";
import { authenticate } from "../middlewares/authenticate.js";
import { authorize } from "../middlewares/authorize.js";
import { validate } from "../middlewares/validate.js";
import { idParamSchema } from "../validators/common.js";
import { userUpdateSchema } from "../validators/auth.validator.js";

const router = Router();

router.use(authenticate, authorize("ADMIN"));

const withId = validate(idParamSchema, "params");

router.get("/", ctrl.list);
router.get("/:id", withId, ctrl.show);
router.put("/:id", withId, validate(userUpdateSchema), ctrl.update);
router.delete("/:id", withId, ctrl.destroy);

export default router;
