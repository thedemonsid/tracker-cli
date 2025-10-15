import { Command } from "commander";
import { input, select } from "@inquirer/prompts";
import { db, closeDatabase } from "../../db/index.js";
import { categoriesTable, tasksTable } from "../../db/schema.js";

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
      console.log("Task created successfully");
      await closeDatabase();
    } catch (error) {
      console.log(error);
      await closeDatabase();
      process.exit(1);
    }
  });
