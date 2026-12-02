import { Router } from "express";
import * as ctrl from "../controllers/centre.controller.js";
import { validate } from "../middlewares/validate.js";
import { idParamSchema } from "../validators/common.js";
import {
  centreSchema,
  centrePatchSchema,
  centreQuerySchema,
} from "../validators/centre.validator.js";

const router = Router();
const withId = validate(idParamSchema, "params");

router.route("/")
  .get(validate(centreQuerySchema, "query"), ctrl.list)
  .post(validate(centreSchema), ctrl.create);

router.route("/:id")
  .get(withId, ctrl.show)
  .put(withId, validate(centreSchema), ctrl.replace)
  .patch(withId, validate(centrePatchSchema), ctrl.patch)
  .delete(withId, ctrl.destroy);

export default router;
