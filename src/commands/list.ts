import { Command } from "commander";
import { listCategoryCommand } from "./list/category.js";

const listCommand = new Command("ls")
  .description("List Command for the tables")
listCommand.addCommand(listCategoryCommand);
export { listCommand }
