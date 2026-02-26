const express = require("express");

const {
  listHabits,
  createHabit,
  updateHabit,
  archiveHabit,
  deleteHabit,
  completeHabit,
  toggleChecklistItem
} = require("../controllers/habit.controller");
const { protect } = require("../middlewares/auth.middleware");
const {
  requireFields,
  validateObjectIdParam,
  validateCreateHabit,
  validateUpdateHabit
} = require("../middlewares/validate.middleware");

const router = express.Router();

router.use(protect);

router.get("/", listHabits);
router.post("/", requireFields(["title"]), validateCreateHabit, createHabit);
router.put("/:id", validateObjectIdParam("id"), validateUpdateHabit, updateHabit);
router.patch("/:id/archive", validateObjectIdParam("id"), archiveHabit);
router.patch("/:id/checklist/:itemIndex/toggle", validateObjectIdParam("id"), toggleChecklistItem);
router.delete("/:id", validateObjectIdParam("id"), deleteHabit);
router.post("/:id/complete", validateObjectIdParam("id"), completeHabit);

module.exports = router;
