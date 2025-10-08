import { relations } from "drizzle-orm/relations";
import { tasks, taskSprints, categories, taskMaster } from "./schema";

export const taskSprintsRelations = relations(taskSprints, ({one}) => ({
	task: one(tasks, {
		fields: [taskSprints.taskId],
		references: [tasks.id]
	}),
}));

export const tasksRelations = relations(tasks, ({one, many}) => ({
	taskSprints: many(taskSprints),
	category: one(categories, {
		fields: [tasks.categoryId],
		references: [categories.id]
	}),
	taskMaster: one(taskMaster, {
		fields: [tasks.taskMasterId],
		references: [taskMaster.id]
	}),
}));

export const categoriesRelations = relations(categories, ({many}) => ({
	tasks: many(tasks),
}));

export const taskMasterRelations = relations(taskMaster, ({many}) => ({
	tasks: many(tasks),
}));