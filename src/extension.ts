import { ExtensionContext } from "vscode";
import { registerFormatter } from "./formatter";

export function activate(context: ExtensionContext) {
  context.subscriptions.push(registerFormatter(context));
}

export function deactivate() {}
