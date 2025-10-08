ALTER TABLE `task_sprints` MODIFY COLUMN `sprint_start` datetime DEFAULT '2025-10-08 18:27:26.257';--> statement-breakpoint
ALTER TABLE `tasks` MODIFY COLUMN `start_time` datetime DEFAULT '2025-10-08 18:27:26.256';--> statement-breakpoint
ALTER TABLE `task_master` ADD CONSTRAINT `task_master_task_date_unique` UNIQUE(`task_date`);--> statement-breakpoint
ALTER TABLE `task_sprints` ADD CONSTRAINT `task_sprints_task_id_tasks_id_fk` FOREIGN KEY (`task_id`) REFERENCES `tasks`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `tasks` ADD CONSTRAINT `tasks_task_master_id_task_master_id_fk` FOREIGN KEY (`task_master_id`) REFERENCES `task_master`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `tasks` ADD CONSTRAINT `tasks_category_id_categories_id_fk` FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE cascade ON UPDATE no action;