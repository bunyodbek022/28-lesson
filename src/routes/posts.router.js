import { Router } from "express"
import { postsController } from "../controllers/index.js"

const router = Router()

router.post("/:id/like", postsController.liked_by)
router.get("/", postsController.find)
router.get("/:id", postsController.findOne)
router.post("/", postsController.create)
router.put("/:id", postsController.update)
router.delete("/:id", postsController.delete)

export { router as postsRoutes }