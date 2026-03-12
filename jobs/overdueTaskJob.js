const cron = require("node-cron");
const Task = require("../models/Task");

const moveOverdueTasksToBacklog = async () => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const result = await Task.updateMany(
      {
        status: { $ne: "DONE" },   
        dueDate: { $lt: today },   
        status: { $ne: "BACKLOG" } 
      },
      {
        $set: { status: "BACKLOG" }
      }
    );

    console.log(
      `Overdue tasks moved to BACKLOG: ${result.modifiedCount}`
    );
  } catch (error) {
    console.error("Failed to move overdue tasks:", error.message);
  }
};


cron.schedule("0 0 * * *", moveOverdueTasksToBacklog);

module.exports = moveOverdueTasksToBacklog;
