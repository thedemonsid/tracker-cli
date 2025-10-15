import { Command } from "commander";
import { listCategoryCommand } from "./list/category.js";
import { listTaskCommand } from "./list/task.js";

const listCommand = new Command("ls")
  .description("List Command for the tables")
listCommand.addCommand(listCategoryCommand);
listCommand.addCommand(listTaskCommand)
export { listCommand }
