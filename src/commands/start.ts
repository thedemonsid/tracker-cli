import { Command } from "commander";
import chalk from "chalk";
import { db } from "../db/index.js";
import { categories, taskMaster, tasks } from "../db/schema.js";
import { and, eq, gte, lt } from "drizzle-orm";

/**
 * Helper: find or create today's task master
 */
async function getOrCreateTodayMaster() {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);

  let record = await db
    .select()
    .from(taskMaster)
    .where(and(
      gte(taskMaster.taskDate, startOfDay),
      lt(taskMaster.taskDate, endOfDay)
    ))
    .limit(1)
    .then(rows => rows[0]);

  if (!record) {
    await db.insert(taskMaster).values({ taskDate: now });
    [record] = await db
      .select()
      .from(taskMaster)
      .where(and(
        gte(taskMaster.taskDate, startOfDay),
        lt(taskMaster.taskDate, endOfDay)
      ))
      .limit(1);
  }

  if (!record) {
    throw new Error("❌ Failed to create or fetch today's task master record.");
  }

  return record;
}

/**
 * Helper: find or create category
 */
async function getOrCreateCategory(categoryName: string): Promise<number> {
  const existing = await db
    .select()
    .from(categories)
    .where(eq(categories.name, categoryName))
    .limit(1)
    .then(rows => rows[0]);

  if (existing) return existing.id;

  await db.insert(categories).values({ name: categoryName });
  const [newCat] = await db
    .select()
    .from(categories)
    .where(eq(categories.name, categoryName))
    .limit(1);

  if (!newCat) throw new Error(`❌ Failed to create category: ${categoryName}`);

  return newCat.id;
}

/**
 * CLI Command: start a new task
 */
export const startCommand = new Command("start")
  .argument("<task>", "Task name")
  .option("--cat <category>", "Category name", "General")
  .description("Start a new task")
  .action(async (taskName: string, options: { cat: string }) => {
    const categoryName = options.cat;

    console.log(chalk.cyan(`🚀 Starting task: ${taskName} [${categoryName}]`));

    try {
      const todayMaster = await getOrCreateTodayMaster();
      const categoryId = await getOrCreateCategory(categoryName);

      const newTask = {
        taskMasterId: todayMaster.id,
        categoryId,
        name: taskName,
      };

      await db.insert(tasks).values(newTask);

      console.log(chalk.green(`✅ Task '${taskName}' started successfully.`));
      process.exit(0); // ✅ Exit on success
    } catch (error) {
      console.error(chalk.red("❌ Failed to start task:"), error);
      process.exit(1); // ❌ Exit on failure
    }
  });
