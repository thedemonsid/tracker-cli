import { Command } from "commander";
import chalk from "chalk";
import { db } from "../db/index.js";
import { taskSprints, tasks } from "../db/schema.js";
import { eq, desc, isNull } from "drizzle-orm";

/**
 * Helper: validate sprint action
 */
function validateAction(action: string): "start" | "stop" {
  if (action !== "start" && action !== "stop") {
    throw new Error("Action must be either 'start' or 'stop'");
  }
  return action as "start" | "stop";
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
 * Helper: find the currently active sprint
 */
async function findActiveSprint() {
  const activeSprint = await db
    .select()
    .from(taskSprints)
    .where(isNull(taskSprints.sprintEnd))
    .orderBy(desc(taskSprints.id))
    .limit(1)
    .then((rows) => rows[0]);

  return activeSprint;
}

/**
 * Helper: start a new sprint
 */
async function startSprint(
  taskId: number,
  focusLevel: "low" | "medium" | "high"
) {
  const newSprint: typeof taskSprints.$inferInsert = {
    taskId,
    focusLevel,
  };

  await db.insert(taskSprints).values(newSprint);
}

/**
 * Helper: stop the active sprint
 */
async function stopSprint(sprintId: number) {
  const updateData: Partial<typeof taskSprints.$inferInsert> = {
    sprintEnd: new Date(),
  };

  await db
    .update(taskSprints)
    .set(updateData)
    .where(eq(taskSprints.id, sprintId));
}

/**
 * CLI Command: manage focus sprints
 */
export const sprintCommand = new Command("sprint")
  .argument("<action>", "start | stop")
  .option("--focus <level>", "Focus level (low | medium | high)", "high")
  .description("Start or stop a focus sprint")
  .action(
    async (
      actionStr: string,
      options: { focus: "low" | "medium" | "high" }
    ) => {
      try {
        const action = validateAction(actionStr);

        if (action === "start") {
          console.log(
            chalk.cyan(`🚀 Starting focus sprint (${options.focus})...`)
          );

          const activeTask = await findActiveTask();
          if (!activeTask) {
            console.log(chalk.yellow("⚠️  No active task found."));
            process.exit(0);
          }

          await startSprint(activeTask.id, options.focus);
          console.log(
            chalk.green(`✅ Focus sprint started (${options.focus}).`)
          );
        }

        if (action === "stop") {
          console.log(chalk.cyan("🛑 Stopping focus sprint..."));

          const activeSprint = await findActiveSprint();
          if (!activeSprint) {
            console.log(chalk.yellow("⚠️  No active sprint found."));
            process.exit(0);
          }

          await stopSprint(activeSprint.id);
          console.log(chalk.green("✅ Sprint stopped successfully."));
        }

        process.exit(0); // ✅ Exit on success
      } catch (error) {
        console.error(chalk.red("❌ Failed to manage sprint:"), error);
        process.exit(1); // ❌ Exit on failure
      }
    }
  );
