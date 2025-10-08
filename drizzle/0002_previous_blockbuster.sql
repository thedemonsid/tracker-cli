ALTER TABLE `task_master` DROP INDEX `task_master_task_date_unique`;--> statement-breakpoint
ALTER TABLE `task_sprints` DROP FOREIGN KEY `task_sprints_task_id_tasks_id_fk`;
--> statement-breakpoint
ALTER TABLE `tasks` DROP FOREIGN KEY `tasks_task_master_id_task_master_id_fk`;
--> statement-breakpoint
ALTER TABLE `tasks` DROP FOREIGN KEY `tasks_category_id_categories_id_fk`;
--> statement-breakpoint
ALTER TABLE `task_sprints` MODIFY COLUMN `sprint_start` datetime DEFAULT '2025-10-08 18:46:02.246';--> statement-breakpoint
ALTER TABLE `tasks` MODIFY COLUMN `start_time` datetime DEFAULT '2025-10-08 18:46:02.245';