import { ExtensionContext, window } from "vscode";
import { registerMultiFormatter } from "./multiFormatter";
import { registerFormatCommand } from "./formatCommand";

export function activate(context: ExtensionContext) {
  const logger = window.createOutputChannel(context.extension.id);

  context.subscriptions.push(logger);
  context.subscriptions.push(registerMultiFormatter(context, logger));
  context.subscriptions.push(registerFormatCommand(logger));
}

export function deactivate() {}
