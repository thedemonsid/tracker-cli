import { Command } from "commander";
import { input } from "@inquirer/prompts";
import { db, closeDatabase } from "../../db/index.js";
import { categoriesTable } from "../../db/schema.js";
import Table from "cli-table3";
import { formatIST } from "../../utils/date.js";
import { eq } from "drizzle-orm";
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

      // Fetch the inserted category by name (since it's unique)
      const [insertedCategory] = await db
        .select()
        .from(categoriesTable)
        .where(eq(categoriesTable.name, categoryName));

      console.log(`✅ Created a new category: ${categoryName}\n`);

      const table = new Table({
        head: ["ID", "Name", "Description", "Created At"],
        colWidths: [5, 30, 40, 25],
        wordWrap: true,
        wrapOnWordBoundary: true,
      });

      if (insertedCategory) {
        table.push([
          insertedCategory.id,
          insertedCategory.name,
          insertedCategory.description || "-",
          formatIST(insertedCategory.createdAt),
        ]);
      }

      console.log(table.toString());
    } catch (err: any) {
      console.error("💥 Error while creating category:", err.message || err);
    } finally {
      await closeDatabase();
    }
  });
