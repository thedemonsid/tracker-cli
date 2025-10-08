import { Command } from "commander";
import chalk from "chalk";
import Table from "cli-table3";
import { db } from "../db/index.js";
import { taskMaster, tasks, categories, taskSprints } from "../db/schema.js";
import { eq, gte, sum, sql } from "drizzle-orm";

/**
 * Helper: validate range parameter
 */
function validateRange(range: string): "today" | "week" {
  if (range !== "today" && range !== "week") {
    throw new Error("Range must be either 'today' or 'week'");
  }
  return range as "today" | "week";
}

/**
 * Helper: get date range condition
 */
function getDateCondition(range: "today" | "week") {
  const today = new Date();

  if (range === "week") {
    const weekAgo = new Date();
    weekAgo.setDate(today.getDate() - 7);
    return gte(taskMaster.taskDate, weekAgo);
  }

  return eq(taskMaster.taskDate, today);
}

/**
 * Helper: fetch productivity data
 */
async function fetchProductivityData(range: "today" | "week") {
  const whereCondition = getDateCondition(range);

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

  return results;
}

/**
 * Helper: create summary table
 */
function createSummaryTable(
  results: Array<{
    taskDate: Date;
    category: string;
    task: string;
    progressPercent: number | null;
    focusMinutes: string | null;
  }>
) {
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

  return table;
}

/**
 * CLI Command: show productivity summary
 */
export const summaryCommand = new Command("summary")
  .argument("[range]", "today | week", "today")
  .description("Show productivity summary")
  .action(async (rangeStr: string) => {
    console.log(chalk.cyan("📊 Generating productivity summary..."));

    try {
      const range = validateRange(rangeStr);
      const results = await fetchProductivityData(range);

      if (!results.length) {
        console.log(chalk.yellow("⚠️  No data found for this range."));
        process.exit(0);
      }

      const table = createSummaryTable(results);

      console.log(chalk.cyan("\n📊 Productivity Summary"));
      console.log(table.toString());
      process.exit(0); // ✅ Exit on success
    } catch (error) {
      console.error(chalk.red("❌ Failed to generate summary:"), error);
      process.exit(1); // ❌ Exit on failure
    }
  });
