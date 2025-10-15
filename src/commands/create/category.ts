import { Command } from "commander";
import { input } from "@inquirer/prompts";
import { db, closeDatabase } from "../../db/index.js";
import { categoriesTable } from "../../db/schema.js";
export const createCategoryCommand = new Command("category")
  .description("Create a new category")
  .action(async () => {
    try {
      const categoryName = await input({ message: "Enter category name" });
      const categoryDescription = await input({
        message: "Enter category description",
      });
      const category: typeof categoriesTable.$inferInsert = {
        name: categoryName,
        description: categoryDescription,
      };
      await db.insert(categoriesTable).values(category);
      console.log("Created A New category", category);
      await closeDatabase();
    } catch (error) {
      console.log(error);
      await closeDatabase();
      process.exit(1);
    }
  });
