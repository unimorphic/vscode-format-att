import { ExtensionContext, window } from "vscode";
import { registerMultiFormatter } from "./multiFormatter";

export function activate(context: ExtensionContext) {
  const logger = window.createOutputChannel(context.extension.id);

  context.subscriptions.push(logger);
  context.subscriptions.push(registerMultiFormatter(context, logger));
}

export function deactivate() {}
