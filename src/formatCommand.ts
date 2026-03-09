import { commands, extensions, OutputChannel, window } from "vscode";
import {
  FormatModes,
  formatModes,
  runFormatters,
} from "./shared/runFormatters";

async function validateCommandParam(arg: unknown) {
  let errorMessage = "";

  const { formatterId, mode } =
    arg && typeof arg === "object"
      ? (arg as { formatterId?: string; mode?: string })
      : {};

  if (!formatterId || typeof formatterId !== "string") {
    errorMessage = "No formatter id provided in the argument";
  } else if (!extensions.getExtension(formatterId)) {
    errorMessage = `Formatter '${formatterId}' was not found`;
  } else if (
    mode &&
    (typeof mode !== "string" ||
      !(formatModes as readonly string[]).includes(mode))
  ) {
    errorMessage = `Unknown mode provided '${mode}'. Valid values are: ${formatModes.join(", ")}`;
  }

  if (errorMessage) {
    const result = await window.showErrorMessage(
      errorMessage,
      "Open Keyboard Shortcuts",
    );
    if (result) {
      await commands.executeCommand(
        "workbench.action.openGlobalKeybindingsFile",
      );
    }

    return null;
  }

  return {
    formatterId: formatterId as string,
    mode: mode as FormatModes | undefined,
  };
}

export function registerFormatCommand(logger: OutputChannel) {
  return commands.registerCommand(
    "vscode-format-att.format",
    async (arg: unknown) => {
      const param = await validateCommandParam(arg);

      if (!param || !window.activeTextEditor) {
        return;
      }

      await runFormatters(
        [{ formatterId: param.formatterId }],
        window.activeTextEditor.document,
        param.mode ?? "document",
        logger,
      );
    },
  );
}
