import { ExtensionContext } from "vscode";
import { registerFormatter } from "./formatter";

export function activate(context: ExtensionContext) {
  registerFormatter();
}

export function deactivate() {}
