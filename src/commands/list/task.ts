import { Command } from "commander";
import { db, closeDatabase } from "../../db/index.js";
import { tasksTable } from "../../db/schema.js";
import Table from "cli-table3";
import { formatIST } from "../../utils/date.js";

export const listTaskCommand = new Command("task")
  .description("Command to list the tasks")
  .action(async () => {
    try {
      const result = await db
        .select()
        .from(tasksTable)
        .orderBy(tasksTable.createdAt);

      if (result.length <= 0) {
        console.log("⚠️  No tasks found.");
        return;
      }

      const tasks = result.map((task) => ({
        id: task.id,
        name: task.name,
        description: task.description,
        status: task.status,
        created_at: task.createdAt,
        updated_at: task.updatedAt,
      }));

      const table = new Table({
        head: [
          "ID",
          "Status",
          "Name",
          "Description",
          "Created At",
          "Updated At",
        ],
        colWidths: [5, 10, 30, 40, 25, 25],
        wordWrap: true,
        wrapOnWordBoundary: true,
      });

      for (const task of tasks) {
        table.push([
          task.id,
          task.status,
          task.name,
          task.description || "-",
          formatIST(task.created_at),
          formatIST(task.updated_at),
        ]);
      }

      console.log(table.toString());
    } catch (err: any) {
      console.error("💥 Error while fetching tasks:", err.message || err);
    } finally {
      await closeDatabase();
    }
  });
