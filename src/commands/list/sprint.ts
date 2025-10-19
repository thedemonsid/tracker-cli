import { Command } from "commander";
import { closeDatabase, db } from "../../db/index.js";
import { taskSprintsTable, tasksTable } from "../../db/schema.js";
import { select } from "@inquirer/prompts";
import { eq, min } from "drizzle-orm";
import Table from "cli-table3"
import { time } from "console";
import { formatTimeWorkedBasedOnStartEnd } from "../../utils/date.js";
export const listSprintCommand = new Command("sprint")
  .description("command to list the sprint commands")
  .action(async function () {
    const tasks = await db.select().from(tasksTable);
    const choices = tasks.map(function (task) {
      return {
        name: task.name,
        value: task.id,
        description: task.description || "-"
      }
    })

    const taskId = await select({ message: "Select the task you want to view the sprints for :", choices: choices });

    const sprints = await db.select().from(taskSprintsTable).where(eq(taskSprintsTable.taskId, taskId));


    const table = new Table({
      head: [
        "ID",
        "Goal",
        "Targeted Time",
        "Start",
        "End",
        "Total",
        "Notes",
      ],
      colWidths: [5, 20, 10, 20, 20, 10, 25],
      wordWrap: true,
      wrapOnWordBoundary: true,
    });

    for (const sprint of sprints) {
      table.push([
        sprint.sprintId,
        sprint.sprintGoal,
        sprint.targetDurationMinutes,
        sprint.sprintStart,
        sprint.sprintEnd,
        formatTimeWorkedBasedOnStartEnd(sprint.sprintStart, sprint.sprintEnd),
        sprint.sprintNotes
      ]);
    }
    console.log(table.toString())

    await closeDatabase()

  })
