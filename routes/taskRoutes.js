const express = require("express");
const Task = require("../models/Task");
const authMiddleware = require("../middleware/authMiddleware");
const allowedStatusTransitions = require("../constants/taskStatusTransitions");

const router = express.Router();


router.post("/", authMiddleware, async (req, res) => {
    const start = Date.now(); // start timer

  try {
    const { title, dueDate } = req.body;

    if (!title || typeof title !== "string" || title.trim() === "") {
      return res.status(400).json({
        message: "Task title is required and cannot be empty"
      });
    }
    if (!dueDate) {
      return res.status(400).json({
        message: "Due date is required"
      });
    }
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(dueDate)) {
      return res.status(400).json({
        message: "Invalid due date format. Use YYYY-MM-DD"
      });
    }
    const parsedDate = new Date(dueDate);
    if (isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        message: "Invalid due date value"
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (parsedDate < today) {
      return res.status(400).json({
        message: "Due date cannot be in the past"
      });
    }
    const task = await Task.create({
      user: req.userId,
      title: title.trim(),
      dueDate: parsedDate
    });



    const duration = Date.now() - start;

    console.log(`Task creation time: ${duration} ms`);


    res.status(201).json({
      message: "Task created successfully",
      task: {
        id: task._id,
        title: task.title,
        dueDate: task.dueDate,
        status: task.status,
        createdAt: task.createdAt
      }
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to create task"
    });
  }
});


router.get("/", authMiddleware, async (req, res) => {
  try {
      const start = Date.now();
    const tasks = await Task.find({ user: req.userId })
       .select("title dueDate status createdAt")
      .sort({ createdAt: -1 })
      .lean(); //returns plain js objects

         const duration = Date.now() - start;

    console.log(`Task fetch time: ${duration} ms`);

    res.status(200).json({
      message: "Tasks fetched successfully",
     tasks: tasks.map(task => ({
  taskId: task._id,
  taskName: task.title,
  dueDate: task.dueDate,
  status: task.status,
  createdAt: task.createdAt
}))
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch tasks"
    });
  }
});


router.patch("/:taskId/status", authMiddleware, async (req, res) => {
  try {
    const { taskId } = req.params;
    const { status: newStatus } = req.body;

    if (!newStatus) {
      return res.status(400).json({
        message: "New status is required"
      });
    }

   
    const task = await Task.findOne({
      _id: taskId,
      user: req.userId
    });

    if (!task) {
      return res.status(404).json({
        message: "Task not found or access denied"
      });
    }

    const currentStatus = task.status;

    if (currentStatus === "DONE") {
      return res.status(400).json({
        message: "Task is already DONE and cannot be updated"
      });
    }

    const allowedNextStatuses = allowedStatusTransitions[currentStatus];

    if (!allowedNextStatuses.includes(newStatus)) {
      return res.status(400).json({
        message: `Invalid status transition from ${currentStatus} to ${newStatus}`
      });
    }

    task.status = newStatus;
  try {
      await task.save(); // concurrency checked here
    } catch (err) {
      if (err.name === "VersionError") {
        return res.status(409).json({
          message: "Task was updated by another request. Please retry."
        });
      }
      throw err;
    }

    res.status(200).json({
      message: "Task status updated successfully",
      task: {
        taskId: task._id,
        status: task.status,
        updatedAt: task.updatedAt
      }
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to update task status"
    });
  }
});



router.delete("/:taskId", authMiddleware, async (req, res) => {
  try {
    const { taskId } = req.params;
    
    const task = await Task.findOne({
      _id: taskId,
      user: req.userId
    });

    if (!task) {
      return res.status(404).json({
        message: "Task not found or access denied"
      });
    }

    await Task.deleteOne({ _id: taskId });

    res.status(200).json({
      message: "Task deleted successfully",
      deletedTaskId: taskId
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to delete task"
    });
  }
});



module.exports = router;
