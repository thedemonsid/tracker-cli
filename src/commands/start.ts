import { Command } from "commander";
import { startSprintCommand } from "./start/sprint.js";

const startCommand = new Command("start")
  .description("A Command to start the sprints or to start the habits")
startCommand.addCommand(startSprintCommand)
export { startCommand }
