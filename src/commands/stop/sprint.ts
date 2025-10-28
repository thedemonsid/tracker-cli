import { Command } from "commander";
import { closeDatabase, db } from "../../db/index.js";
import { taskSprintsTable, tasksTable } from "../../db/schema.js";
import { and, eq } from "drizzle-orm";
import dayjs from "dayjs";
import { editor, input } from "@inquirer/prompts";
import Table from "cli-table3";

export const stopSprintCommand = new Command("sprint")
  .description("Stop the currently running sprint.")
  .action(async () => {
    try {
      const [sprint] = await db
        .select()
        .from(taskSprintsTable)
        .where(eq(taskSprintsTable.isCompleted, false));

      if (!sprint) {
        console.log(
          "⚠️  No active sprint found. Start a sprint before stopping one."
        );
        return;
      }

      const [task] = await db.select().from(tasksTable);

      if (!task) {
        console.log(
          "⚠️  No task found for this sprint. Possible issue with cascade delete."
        );
        return;
      }

      // const now = dayjs();
      // const formattedNow = now.format("YYYY-MM-DD HH:mm");

      const sprintEndInput = await input({
        message: `Sprint end time (press Enter to use default: ${sprint.sprintStart}):`,
        default: sprint.sprintStart || "",
      });

      const sprintEnd = dayjs(sprint.sprintStart, "YYYY-MM-DD HH:mm");
      if (!sprintEnd.isValid()) {
        console.error("❌ Invalid datetime. Use format: YYYY-MM-DD HH:mm");
        return;
      }

      const sprintNotes = await editor({
        message: "Enter sprint notes (Markdown format)",
        postfix: ".md",
      });

      await db
        .update(taskSprintsTable)
        .set({
          sprintEnd: sprintEnd.format("YYYY-MM-DD HH:mm:ss"),
          sprintNotes,
          isCompleted: true,
        })
        .where(
          and(
            eq(taskSprintsTable.taskId, task.id),
            eq(taskSprintsTable.sprintId, sprint.sprintId)
          )
        );

      const sprintStartTime = dayjs(sprint.sprintStart);
      const actualDuration = sprintEnd.diff(sprintStartTime, "minute");

      console.log(
        `✅ Sprint #${sprint.sprintId
        } successfully stopped at ${sprintEnd.format("YYYY-MM-DD HH:mm")}\n`
      );

      const table = new Table({
        head: ["Sprint ID", "Task", "Duration", "Target (min)", "Goal"],
        colWidths: [12, 25, 15, 15, 35],
        wordWrap: true,
        wrapOnWordBoundary: true,
      });

      table.push([
        `#${sprint.sprintId}`,
        task?.name || "-",
        `${actualDuration} min`,
        sprint.targetDurationMinutes || "-",
        sprint.sprintGoal || "-",
      ]);

      console.log(table.toString());
    } catch (err: any) {
      console.error("💥 Error while stopping sprint:", err.message || err);
    } finally {
      await closeDatabase();
    }
  });
