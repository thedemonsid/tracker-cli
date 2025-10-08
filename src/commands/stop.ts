import { Command } from "commander";
import chalk from "chalk";
import { db } from "../db/index.js";
import { tasks } from "../db/schema.js";
import { eq, desc } from "drizzle-orm";

export const stopCommand = new Command("stop")
  .description("Mark the current task as completed")
  .action(async () => {
    const activeTask = await db
      .select()
      .from(tasks)
      .where(eq(tasks.status, "in_progress"))
      .orderBy(desc(tasks.id))
      .limit(1)
      .then((rows) => rows[0]);

    if (!activeTask) {
      console.log(chalk.yellow("⚠️  No active task found."));
      return;
    }

    const updateData: Partial<typeof tasks.$inferInsert> = {
      status: "completed",
      endTime: new Date(),
      progressPercent: 100,
    };

    await db.update(tasks).set(updateData).where(eq(tasks.id, activeTask.id));

    console.log(chalk.green(`✅ Task '${activeTask.name}' completed.`));
  });
