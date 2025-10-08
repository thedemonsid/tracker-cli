import { Command } from "commander";
import chalk from "chalk";
import { db } from "../db/index.js";
import { tasks } from "../db/schema.js";
import { eq, desc } from "drizzle-orm";

export const progressCommand = new Command("progress")
  .argument("<percent>", "Progress percentage (0-100)")
  .option("--note <text>", "Remarks or notes")
  .description("Update task progress and optional note")
  .action(async (percent: number, options: { note?: string }) => {
    const activeTask = await db
      .select()
      .from(tasks)
      .where(eq(tasks.status, "in_progress"))
      .orderBy(desc(tasks.id))
      .limit(1)
      .then((rows) => rows[0]);

    if (!activeTask) {
      console.log(chalk.red("⚠️  No active task in progress."));
      return;
    }

    const updateData: Partial<typeof tasks.$inferInsert> = {
      progressPercent: percent,
      remarks: options.note || activeTask.remarks,
    };

    await db.update(tasks).set(updateData).where(eq(tasks.id, activeTask.id));

    console.log(chalk.green(`📈 Progress updated to ${percent}%`));
    if (options.note) console.log(chalk.gray(`📝 Note: ${options.note}`));
  });
