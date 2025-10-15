import { Command } from "commander";
import { createCategoryCommand } from "./create/category.js";
import { createTaskCommand } from "./create/task.js";
const createCommand = new Command("create")
  .description("Create a new resource");

createCommand.addCommand(createCategoryCommand);
createCommand.addCommand(createTaskCommand);
export { createCommand };
