import { Command } from "commander";
import chalk from "chalk";
import Table from "cli-table3";
import { db } from "../db/index.js";
import { taskMaster, tasks, categories, taskSprints } from "../db/schema.js";
import { eq, gte, sum, sql } from "drizzle-orm";

export const summaryCommand = new Command("summary")
  .argument("[range]", "today | week", "today")
  .description("Show productivity summary")
  .action(async (range: string) => {
    const today = new Date();
    const weekAgo = new Date();
    weekAgo.setDate(today.getDate() - 7);

    const whereCondition =
      range === "week"
        ? gte(taskMaster.taskDate, weekAgo)
        : eq(taskMaster.taskDate, today);

    const results = await db
      .select({
        taskDate: taskMaster.taskDate,
        category: categories.name,
        task: tasks.name,
        progressPercent: tasks.progressPercent,
        focusMinutes: sum(
          sql`TIMESTAMPDIFF(MINUTE, ${taskSprints.sprintStart}, COALESCE(${taskSprints.sprintEnd}, NOW()))`
        ),
      })
      .from(taskMaster)
      .innerJoin(tasks, eq(tasks.taskMasterId, taskMaster.id))
      .innerJoin(categories, eq(categories.id, tasks.categoryId))
      .leftJoin(taskSprints, eq(taskSprints.taskId, tasks.id))
      .where(whereCondition)
      .groupBy(tasks.id)
      .orderBy(taskMaster.taskDate);

    if (!results.length) {
      console.log(chalk.yellow("⚠️  No data for this range."));
      return;
    }

    const table = new Table({
      head: ["Date", "Category", "Task", "% Done", "Focus (min)"],
    });

    for (const result of results) {
      table.push([
        result.taskDate.toISOString().split("T")[0],
        result.category,
        result.task,
        result.progressPercent || 0,
        result.focusMinutes || 0,
      ]);
    }

    console.log(chalk.cyan("\n📊 Productivity Summary"));
    console.log(table.toString());
  });
