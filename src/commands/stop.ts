import { Command } from "commander";
import chalk from "chalk";
import { db } from "../db/index.js";
import { tasks } from "../db/schema.js";
import { eq, desc } from "drizzle-orm";

/**
 * Helper: find the currently active task
 */
async function findActiveTask() {
  const activeTask = await db
    .select()
    .from(tasks)
    .where(eq(tasks.status, "in_progress"))
    .orderBy(desc(tasks.id))
    .limit(1)
    .then((rows) => rows[0]);

  return activeTask;
}

/**
 * Helper: mark task as completed
 */
async function completeTask(taskId: number) {
  const updateData: Partial<typeof tasks.$inferInsert> = {
    status: "completed",
    endTime: new Date(),
    progressPercent: 100,
  };

  await db.update(tasks).set(updateData).where(eq(tasks.id, taskId));
}

/**
 * CLI Command: stop current task
 */
export const stopCommand = new Command("stop")
  .description("Mark the current task as completed")
  .action(async () => {
    console.log(chalk.cyan("🛑 Stopping current task..."));

    try {
      const activeTask = await findActiveTask();

      if (!activeTask) {
        console.log(chalk.yellow("⚠️  No active task found."));
        process.exit(0);
      }

      await completeTask(activeTask.id);

      console.log(
        chalk.green(`✅ Task '${activeTask.name}' completed successfully.`)
      );
      process.exit(0); // ✅ Exit on success
    } catch (error) {
      console.error(chalk.red("❌ Failed to stop task:"), error);
      process.exit(1); // ❌ Exit on failure
    }
  });
