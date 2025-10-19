import { relations } from "drizzle-orm";
import {
  boolean,
  index,
  int,
  mysqlEnum,
  mysqlTable,
  primaryKey,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

const timestamps = {
  createdAt: timestamp("created_at", { fsp: 0 }).defaultNow(),
  updatedAt: timestamp("updated_at", { fsp: 0 }).defaultNow().onUpdateNow(),
};

export const categoriesTable = mysqlTable("categories", {
  id: int('id').primaryKey().autoincrement(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  description: text("description"),
  ...timestamps
});

export const tasksTable = mysqlTable("tasks", {
  id: int('id').primaryKey().autoincrement(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  categoryId: int("category_id").references(() => categoriesTable.id).notNull(),
  status: mysqlEnum("status", ["pending", "in_progress", "completed"]).default(
    "in_progress"
  ),
  ...timestamps,
},
  (table) => [
    index("task_category_id_idx").on(table.categoryId),
    index("task_status_idx").on(table.status)
  ]
)
export const taskSprintsTable = mysqlTable("task_sprints", {
  taskId: int("task_id").references(() => tasksTable.id, { onDelete: "cascade" }).notNull(),
  sprintId: int("sprint_id").notNull(),
  sprintStart: timestamp("sprint_start", { mode: "string" }).defaultNow(),
  sprintGoal: text("sprint_goal").default("Work on the current task with dedication"),
  targetDurationMinutes: int("target_duration_minutes").notNull(),
  sprintNotes: text("sprint_notes"),
  sprintEnd: timestamp("sprint_end", { mode: "string" }),
  isCompleted: boolean("is_completed").default(false),
  ...timestamps
},
  (table) => [
    primaryKey({ columns: [table.taskId, table.sprintId] }),
    index("sprint_started_at_idx").on(table.sprintStart)
  ]
);

// export const habitsTable = mysqlTable("habits", {
//   habitId: int('habit_id').primaryKey().autoincrement(),
//   habitName: varchar("habit_name", { length: 255 }).unique().notNull(),
//   habitDescription: text("habit_description"),
//   status: mysqlEnum("status", ["active", "inactive"]).default("active"),
//   ...timestamps
// },
//   (table) => [
//     index("habit_status_idx").on(table.status)
//   ]);
// export const habitLogsTable = mysqlTable("habit_logs", {
//   habitId: int('habit_id').references(() => habitsTable.habitId, { onDelete: "cascade" }).notNull(),
//   habitLogId: int('habit_log_id'),
//   remark: text("remark"),
//   logDate: timestamp("log_date", { mode: "string", fsp: 0 }).defaultNow(),
//   ...timestamps
// },
//   (table) => [
//     primaryKey({ columns: [table.habitId, table.habitLogId] }),
//     index("habit_log_created_at_idx").on(table.createdAt)
//   ]
// )
export const tasksRelations = relations(tasksTable, ({ one, many }) => ({
  taskSprints: many(taskSprintsTable),
  category: one(categoriesTable, {
    fields: [tasksTable.categoryId],
    references: [categoriesTable.id]
  }),
}));

export const taskSprintsRelations = relations(taskSprintsTable, ({ one }) => ({
  task: one(tasksTable, {
    fields: [taskSprintsTable.taskId],
    references: [tasksTable.id]
  }),
}));

export const categoriesRelations = relations(categoriesTable, ({ many }) => ({
  categoriesTasks: many(tasksTable),
}));

// export const habitsRelations = relations(habitsTable, ({ many }) => ({
//   habitLogs: many(habitLogsTable),
// }))
//
// export const habitLogsRelations = relations(habitLogsTable, ({ one }) => ({
//   habit: one(habitsTable, {
//     fields: [habitLogsTable.habitId],
//     references: [habitsTable.habitId]
//   })
// }));
