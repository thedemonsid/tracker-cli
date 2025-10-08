import { Command } from "commander";
import chalk from "chalk";
import { db } from "../db/index.js";
import { categories, taskMaster, tasks } from "../db/schema.js";
import { eq } from "drizzle-orm";

export const startCommand = new Command("start")
  .argument("<task>", "Task name")
  .option("--cat <category>", "Category name", "General")
  .description("Start a new task")
  .action(async (taskName: string, options: { cat: string }) => {
    const categoryName = options.cat;

    console.log(chalk.cyan(`🚀 Starting task: ${taskName} [${categoryName}]`));

    const today = new Date();

    // Ensure today's task_master exists
    await db
      .insert(taskMaster)
      .values({ taskDate: today })
      .onDuplicateKeyUpdate({ set: { taskDate: today } });

    // Get today's task master record
    const todayMaster = await db
      .select()
      .from(taskMaster)
      .where(eq(taskMaster.taskDate, today))
      .limit(1)
      .then((rows) => rows[0]);

    if (!todayMaster) {
      console.log(
        chalk.red("❌ Failed to create or find today's task master.")
      );
      return;
    }

    // Find or create category
    const existingCategory = await db
      .select()
      .from(categories)
      .where(eq(categories.name, categoryName))
      .limit(1)
      .then((rows) => rows[0]);

    let categoryId: number;
    if (existingCategory) {
      categoryId = existingCategory.id;
    } else {
      const newCategory: typeof categories.$inferInsert = {
        name: categoryName,
      };
      const [result] = await db.insert(categories).values(newCategory);
      categoryId = (result as any).insertId;
    }

    // Create new task
    const newTask: typeof tasks.$inferInsert = {
      taskMasterId: todayMaster.id,
      categoryId,
      name: taskName,
    };

    await db.insert(tasks).values(newTask);
    console.log(chalk.green(`✅ Task started successfully.`));
  });
