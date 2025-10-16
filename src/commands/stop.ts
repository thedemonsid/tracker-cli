import { Command } from "commander";
import { stopSprintCommand } from "./stop/sprint.js";
const stopCommand = new Command("stop").description("The command to stop the sprints and habits");

stopCommand.addCommand(stopSprintCommand);
export { stopCommand }
