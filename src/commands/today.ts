import { Command } from "commander";
import chalk from "chalk";
import Table from "cli-table3";
import { db } from "../db/index.js";
import { taskMaster, tasks, categories, taskSprints } from "../db/schema.js";
import { eq, and, gte, lt, sum, sql, count } from "drizzle-orm";

/**
 * Helper: get today's date range
 */
function getTodayRange() {
  const now = new Date();
  const startOfDay = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    0,
    0,
    0,
    0
  );
  const endOfDay = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    0,
    0
  );

  return { startOfDay, endOfDay };
}

/**
 * Helper: fetch today's tasks with sprint data
 */
async function fetchTodayTasks() {
  const { startOfDay, endOfDay } = getTodayRange();

  const results = await db
    .select({
      taskId: tasks.id,
      taskName: tasks.name,
      category: categories.name,
      status: tasks.status,
      progressPercent: tasks.progressPercent,
      startTime: tasks.startTime,
      endTime: tasks.endTime,
      remarks: tasks.remarks,
      sprintCount: count(taskSprints.id),
      totalSprintMinutes: sum(
        sql`TIMESTAMPDIFF(MINUTE, ${taskSprints.sprintStart}, COALESCE(${taskSprints.sprintEnd}, NOW()))`
      ),
      activeSprint: sql<boolean>`CASE WHEN EXISTS(SELECT 1 FROM ${taskSprints} WHERE ${taskSprints.taskId} = ${tasks.id} AND ${taskSprints.sprintEnd} IS NULL) THEN 1 ELSE 0 END`,
    })
    .from(taskMaster)
    .innerJoin(tasks, eq(tasks.taskMasterId, taskMaster.id))
    .innerJoin(categories, eq(categories.id, tasks.categoryId))
    .leftJoin(taskSprints, eq(taskSprints.taskId, tasks.id))
    .where(
      and(
        gte(taskMaster.taskDate, startOfDay),
        lt(taskMaster.taskDate, endOfDay)
      )
    )
    .groupBy(tasks.id)
    .orderBy(tasks.id);

  return results;
}

/**
 * Helper: format status with colors
 */
function formatStatus(status: string | null) {
  switch (status) {
    case "completed":
      return chalk.green("✅ Completed");
    case "in_progress":
      return chalk.yellow("🔄 In Progress");
    case "pending":
      return chalk.gray("⏳ Pending");
    default:
      return chalk.gray("❓ Unknown");
  }
}

/**
 * Helper: format time
 */
function formatTime(time: Date | null) {
  if (!time) return "—";
  return time.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

/**
 * Helper: format sprint info
 */
function formatSprintInfo(
  sprintCount: number | string | null,
  totalMinutes: string | null,
  activeSprint: boolean
) {
  const count =
    typeof sprintCount === "number"
      ? sprintCount
      : sprintCount
      ? parseInt(sprintCount)
      : 0;
  const minutes = totalMinutes ? parseInt(totalMinutes) : 0;

  if (count === 0) return chalk.gray("—");

  const sprintIcon = activeSprint ? "🔥" : "⏹️";
  return `${sprintIcon} ${count} (${minutes}m)`;
}

/**
 * Helper: format minutes to hours and minutes
 */
function formatDuration(totalMinutes: number) {
  if (totalMinutes === 0) return "0m";

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

/**
 * Helper: create tasks table
 */
function createTasksTable(
  tasks: Array<{
    taskId: number;
    taskName: string;
    category: string;
    status: string | null;
    progressPercent: number | null;
    startTime: Date | null;
    endTime: Date | null;
    remarks: string | null;
    sprintCount: number | string | null;
    totalSprintMinutes: string | null;
    activeSprint: boolean;
  }>
) {
  const table = new Table({
    head: [
      "ID",
      "Task",
      "Category",
      "Status",
      "Progress",
      "Sprints",
      "Start",
      "End",
      "Notes",
    ],
    colWidths: [5, 20, 12, 12, 8, 12, 8, 8, 15],
  });

  for (const task of tasks) {
    table.push([
      task.taskId,
      task.taskName,
      task.category,
      formatStatus(task.status),
      `${task.progressPercent || 0}%`,
      formatSprintInfo(
        task.sprintCount,
        task.totalSprintMinutes,
        task.activeSprint
      ),
      formatTime(task.startTime),
      formatTime(task.endTime),
      task.remarks
        ? task.remarks.substring(0, 12) +
          (task.remarks.length > 12 ? "..." : "")
        : "—",
    ]);
  }

  return table;
}

/**
 * Helper: display tasks summary
 */
function displayTasksSummary(
  tasks: Array<{
    status: string | null;
    sprintCount: number | string | null;
    totalSprintMinutes: string | null;
    activeSprint: boolean;
  }>
) {
  const summary = tasks.reduce((acc, task) => {
    const status = task.status || "unknown";
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Sprint statistics
  const sprintStats = tasks.reduce(
    (acc, task) => {
      const count =
        typeof task.sprintCount === "number"
          ? task.sprintCount
          : task.sprintCount
          ? parseInt(task.sprintCount)
          : 0;
      const minutes = task.totalSprintMinutes
        ? parseInt(task.totalSprintMinutes)
        : 0;

      acc.totalSprints += count;
      acc.totalMinutes += minutes;
      if (task.activeSprint) acc.activeSprints += 1;

      return acc;
    },
    { totalSprints: 0, totalMinutes: 0, activeSprints: 0 }
  );

  console.log(chalk.cyan("\n📊 Today's Summary:"));
  if (summary.completed)
    console.log(chalk.green(`✅ Completed: ${summary.completed}`));
  if (summary.in_progress)
    console.log(chalk.yellow(`🔄 In Progress: ${summary.in_progress}`));
  if (summary.pending)
    console.log(chalk.gray(`⏳ Pending: ${summary.pending}`));
  console.log(chalk.blue(`📝 Total Tasks: ${tasks.length}`));

  console.log(chalk.cyan("\n🏃‍♂️ Sprint Summary:"));
  console.log(chalk.magenta(`🔥 Active Sprints: ${sprintStats.activeSprints}`));
  console.log(chalk.blue(`📊 Total Sprints: ${sprintStats.totalSprints}`));
  console.log(
    chalk.yellow(
      `⏱️  Total Focus Time: ${formatDuration(sprintStats.totalMinutes)}`
    )
  );
}

/**
 * CLI Command: show today's tasks
 */
export const todayCommand = new Command("today")
  .description("Show all tasks for today")
  .action(async () => {
    console.log(chalk.cyan("📅 Fetching today's tasks..."));

    try {
      const tasks = await fetchTodayTasks();

      if (!tasks.length) {
        console.log(chalk.yellow("⚠️  No tasks found for today."));
        console.log(
          chalk.blue("💡 Use 'tracker start <task>' to create your first task!")
        );
        process.exit(0);
      }

      const table = createTasksTable(tasks);
      const today = new Date().toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      console.log(chalk.cyan(`\n📅 Tasks for ${today}`));
      console.log(table.toString());

      displayTasksSummary(tasks);

      process.exit(0); // ✅ Exit on success
    } catch (error) {
      console.error(chalk.red("❌ Failed to fetch today's tasks:"), error);
      process.exit(1); // ❌ Exit on failure
    }
  });
