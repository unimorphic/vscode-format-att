import { ExtensionContext, window } from "vscode";
import { registerFormatter } from "./formatter";

export function activate(context: ExtensionContext) {
  const logger = window.createOutputChannel(context.extension.id);

  context.subscriptions.push(logger);
  context.subscriptions.push(registerFormatter(context, logger));
}

export function deactivate() {}
