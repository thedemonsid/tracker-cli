import { Command } from "commander";
import { tasksTable, taskSprintsTable } from "../../db/schema.js";
import { select, input, confirm } from "@inquirer/prompts";
import dayjs from "dayjs";
import { and, count, eq } from "drizzle-orm";
import { db, closeDatabase } from "../../db/index.js";
import Table from "cli-table3";

export const startSprintCommand = new Command("sprint")
  .description("Start a new sprint for a selected task")
  .action(async () => {
    try {
      const tasks = await db
        .select({
          id: tasksTable.id,
          name: tasksTable.name,
          description: tasksTable.description,
        })
        .from(tasksTable)
        .orderBy(tasksTable.createdAt);

      if (!tasks.length) {
        console.log("⚠️  No tasks found. Create a task first.");
        return;
      }

      const taskId = await select({
        message: "Select a task to start the sprint:",
        choices: tasks.map((t) => ({
          name: t.name,
          value: t.id,
          description: t.description || "",
        })),
      });

      const now = dayjs();
      const formattedNow = now.format("YYYY-MM-DD HH:mm");

      const sprintStartInput = await input({
        message: `Sprint start time (press Enter to use default: ${formattedNow}):`,
        default: formattedNow,
      });

      const sprintStart = dayjs(sprintStartInput, "YYYY-MM-DD HH:mm");

      if (!sprintStart.isValid()) {
        console.error("❌ Invalid datetime. Use format: YYYY-MM-DD HH:mm");
        return;
      }

      const sprintGoal = await input({
        message: "Sprint goal:",
        default: "Work on the current task with dedication",
      });

      const targetDurationInput = await input({
        message: "Target duration (minutes):",
        default: "60",
      });

      const targetDurationMinutes = Number(targetDurationInput);
      if (
        isNaN(targetDurationMinutes) ||
        !Number.isFinite(targetDurationMinutes) ||
        targetDurationMinutes <= 0
      ) {
        console.error("❌ Please enter a valid positive number for duration.");
        return;
      }

      const confirmStart = await confirm({
        message: `Start sprint now ?`,
        default: true,
      });

      if (!confirmStart) {
        console.log("❌ Sprint creation cancelled.");
        return;
      }

      // Check for existing active sprint for this task
      const existing = await db
        .select()
        .from(taskSprintsTable)
        .where(
          and(
            eq(taskSprintsTable.taskId, taskId),
            eq(taskSprintsTable.isCompleted, false)
          )
        );

      if (existing.length > 0) {
        console.log(
          "⚠️  An active sprint for this task already exists and is not completed."
        );
        return;
      }

      // Get next sprintId for this task
      const result = await db
        .select({ total: count(taskSprintsTable.sprintId) })
        .from(taskSprintsTable)
        .where(eq(taskSprintsTable.taskId, taskId));

      const sprintId = (result?.[0]?.total ?? 0) + 1;

      const taskSprint: typeof taskSprintsTable.$inferInsert = {
        taskId,
        sprintId: sprintId,
        sprintStart: sprintStart.format("YYYY-MM-DD HH:mm:ss"),
        sprintGoal,
        targetDurationMinutes,
        isCompleted: false,
      };

      await db.insert(taskSprintsTable).values(taskSprint);

      const [selectedTask] = await db
        .select()
        .from(tasksTable)
        .where(eq(tasksTable.id, taskId));

      console.log(
        `✅ Sprint started at ${sprintStart.format("DD MMM YYYY, hh:mm A")}\n`
      );

      const table = new Table({
        head: ["Sprint ID", "Task", "Start Time", "Goal", "Target (min)"],
        colWidths: [12, 25, 20, 35, 15],
        wordWrap: true,
        wrapOnWordBoundary: true,
      });

      table.push([
        `#${sprintId}`,
        selectedTask?.name || "-",
        sprintStart.format("DD MMM, hh:mm A"),
        sprintGoal,
        targetDurationMinutes,
      ]);

      console.log(table.toString());
    } catch (err: any) {
      console.error("💥 Error while starting sprint:", err.message || err);
    } finally {
      await closeDatabase();
    }
  });
