import { Command } from "commander";
import chalk from "chalk";
import { db } from "../db/index.js";
import { tasks } from "../db/schema.js";
import { eq, desc } from "drizzle-orm";

/**
 * Helper: validate progress percentage
 */
function validateProgress(percent: string): number {
  const num = Number(percent);
  if (isNaN(num)) {
    throw new Error("Progress must be a valid number");
  }
  if (num < 0 || num > 100) {
    throw new Error("Progress must be between 0 and 100");
  }
  return num;
}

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
 * Helper: update task progress
 */
async function updateTaskProgress(
  taskId: number,
  percent: number,
  note?: string,
  currentRemarks?: string | null
) {
  const updateData: Partial<typeof tasks.$inferInsert> = {
    progressPercent: percent,
    remarks: note || currentRemarks,
  };

  await db.update(tasks).set(updateData).where(eq(tasks.id, taskId));
}

/**
 * CLI Command: update task progress
 */
export const progressCommand = new Command("progress")
  .argument("<percent>", "Progress percentage (0-100)")
  .option("--note <text>", "Remarks or notes")
  .description("Update task progress and optional note")
  .action(async (percentStr: string, options: { note?: string }) => {
    console.log(chalk.cyan("📈 Updating task progress..."));

    try {
      const percent = validateProgress(percentStr);
      const activeTask = await findActiveTask();

      if (!activeTask) {
        console.log(chalk.yellow("⚠️  No active task in progress."));
        process.exit(0);
      }

      await updateTaskProgress(
        activeTask.id,
        percent,
        options.note,
        activeTask.remarks
      );

      console.log(chalk.green(`✅ Progress updated to ${percent}%`));
      if (options.note) {
        console.log(chalk.gray(`📝 Note: ${options.note}`));
      }
      process.exit(0); // ✅ Exit on success
    } catch (error) {
      console.error(chalk.red("❌ Failed to update progress:"), error);
      process.exit(1); // ❌ Exit on failure
    }
  });
