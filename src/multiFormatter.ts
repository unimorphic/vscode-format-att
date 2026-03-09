import {
  commands,
  ExtensionContext,
  extensions,
  languages,
  OutputChannel,
  Position,
  ProgressLocation,
  Range,
  TextDocument,
  TextEdit,
  window,
  workspace,
} from "vscode";
import { FormatterConfig, runFormatters } from "./shared/runFormatters";

const settingNames = {
  formatters: { section: "vscode-format-att", name: "formatters" },
};

async function validateFormatters(
  formatters: FormatterConfig[],
  context: ExtensionContext,
) {
  let errorMessage = "";

  if (formatters.length <= 0) {
    errorMessage = "No formatters are configured";
  } else {
    for (const formatter of formatters) {
      if (!formatter.formatterId) {
        errorMessage = `Formatter '${JSON.stringify(formatter)}' is missing a id`;
        break;
      }

      if (formatter.formatterId === context.extension.id) {
        errorMessage = `Formatter '${formatter.formatterId}' is not valid as it is the current extension`;
        break;
      }

      if (!extensions.getExtension(formatter.formatterId)) {
        errorMessage = `Formatter '${formatter.formatterId}' was not found`;
        break;
      }
    }
  }

  if (errorMessage) {
    const result = await window.showErrorMessage(errorMessage, "Open Settings");
    if (result) {
      await commands.executeCommand(
        "workbench.action.openSettingsJson",
        `${settingNames.formatters.section}.${settingNames.formatters.name}`,
      );
    }

    return false;
  }

  return true;
}

export function registerMultiFormatter(
  context: ExtensionContext,
  logger: OutputChannel,
) {
  return languages.registerDocumentRangeFormattingEditProvider("*", {
    async provideDocumentRangeFormattingEdits(
      document: TextDocument,
      range: Range,
    ): Promise<TextEdit[]> {
      const extensionConfig = workspace.getConfiguration(
        settingNames.formatters.section,
        document,
      );

      const rawFormatters = extensionConfig.get<(FormatterConfig | string)[]>(
        settingNames.formatters.name,
        [],
      );
      const formatters = rawFormatters.map((f) =>
        typeof f === "string"
          ? { formatterId: f.toLowerCase().trim() }
          : {
              formatterId: f.formatterId?.toLowerCase().trim(),
              languageId: f.languageId?.toLowerCase().trim(),
            },
      );

      if (!(await validateFormatters(formatters, context))) {
        return [];
      }

      const entireDocument = new Range(
        new Position(0, 0),
        document.lineAt(document.lineCount - 1).range.end,
      );

      await window.withProgress(
        { location: ProgressLocation.Window, title: "Formatting" },
        () =>
          runFormatters(
            formatters,
            document,
            range.isEmpty || range.isEqual(entireDocument)
              ? "document"
              : "selection",
            logger,
          ),
      );

      return [];
    },
  });
}
