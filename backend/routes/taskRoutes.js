import express from "express";
import Task from "../models/Task.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();
router.use(authMiddleware);

// Get the signed-in user's tasks. Optional query params: status=all|active|completed, search=text
router.get("/", async (req, res) => {
  try {
    const { status = "all", search = "" } = req.query;
    const filter = { user: req.userId };
    if (status === "active") filter.completed = false;
    if (status === "completed") filter.completed = true;
    if (search.trim()) filter.title = { $regex: search.trim(), $options: "i" };
    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: "Could not retrieve tasks" });
  }
});

// Create a task
router.post("/", async (req, res) => {
  try {
    const { title, description = "", dueDate = null } = req.body;
    if (!title?.trim()) return res.status(400).json({ message: "Task title is required" });
    const task = await Task.create({
      user: req.userId,
      title: title.trim(),
      description: description.trim(),
      dueDate: dueDate || null
    });
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: "Could not create task" });
  }
});

// Update a task; ownership is enforced in the query
router.put("/:id", async (req, res) => {
  try {
    const updates = {};
    for (const field of ["title", "description", "completed", "dueDate"]) {
      if (field in req.body) updates[field] = req.body[field];
    }
    if (typeof updates.title === "string") updates.title = updates.title.trim();
    if (updates.title === "") return res.status(400).json({ message: "Task title cannot be empty" });

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { $set: updates },
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  } catch (error) {
    res.status(400).json({ message: "Could not update task" });
  }
});

// Delete a task belonging to the signed-in user
router.delete("/:id", async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json({ message: "Task deleted" });
  } catch (error) {
    res.status(400).json({ message: "Could not delete task" });
  }
});

export default router;
