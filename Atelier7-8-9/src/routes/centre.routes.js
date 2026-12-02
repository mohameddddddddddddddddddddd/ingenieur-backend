import { Router } from "express";
import * as ctrl from "../controllers/centre.controller.js";
import { validate } from "../middlewares/validate.js";
import { authenticate } from "../middlewares/authenticate.js";
import { authorize } from "../middlewares/authorize.js";
import { idParamSchema } from "../validators/common.js";
import {
  centreSchema,
  centrePatchSchema,
  centreQuerySchema,
} from "../validators/centre.validator.js";

const router = Router();
const withId = validate(idParamSchema, "params");
const adminOnly = [authenticate, authorize("ADMIN")];

router.route("/")
  .get(validate(centreQuerySchema, "query"), ctrl.list)
  .post(...adminOnly, validate(centreSchema), ctrl.create);

router.route("/:id")
  .get(withId, ctrl.show)
  .put(...adminOnly, withId, validate(centreSchema), ctrl.replace)
  .patch(...adminOnly, withId, validate(centrePatchSchema), ctrl.patch)
  .delete(...adminOnly, withId, ctrl.destroy);

export default router;
