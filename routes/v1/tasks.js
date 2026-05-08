const express = require("express");
const { body } = require("express-validator");
const validate = require("../../middleware/validate");
const { protect } = require("../../middleware/auth");
const {
  createTask,
  getTasks,
  getTask,
  updateTask,
  deleteTask,
} = require("../../controllers/taskController");

const router = express.Router();

router.use(protect);

router.post(
  "/",
  [
    body("title").trim().notEmpty().withMessage("Title is required"),
    body("status")
      .optional()
      .isIn(["pending", "in_progress", "completed"])
      .withMessage("Invalid status"),
    body("priority")
      .optional()
      .isIn(["low", "medium", "high"])
      .withMessage("Invalid priority"),
    body("dueDate")
      .optional()
      .isISO8601()
      .withMessage("Invalid date format"),
  ],
  validate,
  createTask
);

router.get("/", getTasks);
router.get("/:id", getTask);

router.put(
  "/:id",
  [
    body("title")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("Title cannot be empty"),
    body("status")
      .optional()
      .isIn(["pending", "in_progress", "completed"])
      .withMessage("Invalid status"),
    body("priority")
      .optional()
      .isIn(["low", "medium", "high"])
      .withMessage("Invalid priority"),
  ],
  validate,
  updateTask
);

router.delete("/:id", deleteTask);

module.exports = router;
