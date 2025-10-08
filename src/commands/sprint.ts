import { Command } from "commander";
import chalk from "chalk";
import { db } from "../db/index.js";
import { taskSprints, tasks } from "../db/schema.js";
import { eq, desc, isNull } from "drizzle-orm";

export const sprintCommand = new Command("sprint")
  .argument("<action>", "start | stop")
  .option("--focus <level>", "Focus level (low | medium | high)", "high")
  .description("Start or stop a focus sprint")
  .action(
    async (action: string, options: { focus: "low" | "medium" | "high" }) => {
      if (action === "start") {
        const activeTask = await db
          .select()
          .from(tasks)
          .where(eq(tasks.status, "in_progress"))
          .orderBy(desc(tasks.id))
          .limit(1)
          .then((rows) => rows[0]);

        if (!activeTask) {
          console.log(chalk.red("⚠️  No active task found."));
          return;
        }

        const newSprint: typeof taskSprints.$inferInsert = {
          taskId: activeTask.id,
          focusLevel: options.focus,
        };

        await db.insert(taskSprints).values(newSprint);
        console.log(chalk.green(`🕐 Focus sprint started (${options.focus}).`));
      }

      if (action === "stop") {
        // Find the most recent sprint that hasn't ended
        const activeSprint = await db
          .select()
          .from(taskSprints)
          .where(isNull(taskSprints.sprintEnd))
          .orderBy(desc(taskSprints.id))
          .limit(1)
          .then((rows) => rows[0]);

        if (!activeSprint) {
          console.log(chalk.yellow("⚠️  No active sprint found."));
          return;
        }

        const updateData: Partial<typeof taskSprints.$inferInsert> = {
          sprintEnd: new Date(),
        };

        await db
          .update(taskSprints)
          .set(updateData)
          .where(eq(taskSprints.id, activeSprint.id));

        console.log(chalk.cyan("⏹ Sprint stopped."));
      }
    }
  );
