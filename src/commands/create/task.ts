import { Command } from "commander";
import { input, select } from "@inquirer/prompts";
import { db, closeDatabase } from "../../db/index.js";
import { categoriesTable, tasksTable } from "../../db/schema.js";
import Table from "cli-table3";
import { formatIST } from "../../utils/date.js";
import { eq } from "drizzle-orm";

export const createTaskCommand = new Command("task")
  .description("Create a new Task")
  .action(async () => {
    try {
      const taskName = await input({ message: "Enter Task name" });
      const taskDescription = await input({
        message: "Enter Task description",
      });
      const taskCategories = (await db.select().from(categoriesTable)).map(
        (category) => {
          return {
            name: category.name,
            value: category.id,
            decription: category.description,
          };
        }
      );

      if (!taskCategories.length) {
        console.log("⚠️  No categories found. Create a category first.");
        return;
      }

      const category = await select({
        message: "Select category",
        choices: taskCategories,
      });
      const task: typeof tasksTable.$inferInsert = {
        name: taskName,
        description: taskDescription,
        categoryId: category,
        status: "pending",
      };
      await db.insert(tasksTable).values(task);

      // Fetch the most recently inserted task for this category
      const [insertedTask] = await db
        .select()
        .from(tasksTable)
        .where(eq(tasksTable.categoryId, category))
        .orderBy(tasksTable.createdAt)
        .limit(1);

      const [categoryInfo] = await db
        .select()
        .from(categoriesTable)
        .where(eq(categoriesTable.id, category));

      console.log(`✅ Task created successfully: ${taskName}\n`);

      const table = new Table({
        head: ["ID", "Status", "Name", "Description", "Category", "Created At"],
        colWidths: [5, 10, 25, 35, 20, 25],
        wordWrap: true,
        wrapOnWordBoundary: true,
      });

      if (insertedTask) {
        table.push([
          insertedTask.id,
          insertedTask.status,
          insertedTask.name,
          insertedTask.description || "-",
          categoryInfo?.name || "-",
          formatIST(insertedTask.createdAt),
        ]);
      }

      console.log(table.toString());
    } catch (err: any) {
      console.error("💥 Error while creating task:", err.message || err);
    } finally {
      await closeDatabase();
    }
  });
