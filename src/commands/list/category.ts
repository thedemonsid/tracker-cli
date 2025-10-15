import { Command } from "commander";
import { db, closeDatabase } from "../../db/index.js";
import { categoriesTable } from "../../db/schema.js";
import Table from "cli-table3";
import { formatIST } from "../../utils/date.js";

export const listCategoryCommand = new Command("category")
  .description("List all categories")
  .action(async () => {
    try {
      const result = await db
        .select()
        .from(categoriesTable)
        .orderBy(categoriesTable.createdAt);

      const categories = result.map((category) => ({
        id: category.id,
        name: category.name,
        description: category.description,
        created_at: category.createdAt,
        updated_at: category.updatedAt,
      }));

      if (categories.length === 0) {
        console.log("⚠️  No categories found.");
        await closeDatabase();
        return;
      }

      const table = new Table({
        head: ["ID", "Name", "Description", "Created At", "Updated At"],
        colWidths: [5, 30, 40, 25, 25],
        wordWrap: true,
        wrapOnWordBoundary: true,
      });

      for (const category of categories) {
        table.push([
          category.id,
          category.name,
          category.description || "-",
          formatIST(category.created_at),
          formatIST(category.updated_at),
        ]);
      }

      console.log(table.toString());

      await closeDatabase();
    } catch (error) {
      console.error("❌ Error fetching categories:", error);
      await closeDatabase();
      process.exit(1);
    }
  });
