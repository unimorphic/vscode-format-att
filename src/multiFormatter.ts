import {
  commands,
  ConfigurationTarget,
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
  WorkspaceConfiguration,
} from "vscode";

interface FormatterConfig {
  formatterId: string;
  languageId?: string;
}

const settingNames = {
  defaultFormatter: { section: "editor", name: "defaultFormatter" },
  formatters: { section: "vscode-format-att", name: "formatters" },
};

/**
 * Gets the config location to override from the most specific config location that's currently set
 */
function getConfigTarget(config: WorkspaceConfiguration, section: string) {
  const info = config.inspect<string | null>(section);

  if (info?.workspaceFolderLanguageValue !== undefined) {
    return ConfigurationTarget.WorkspaceFolder;
  }
  if (info?.workspaceLanguageValue !== undefined) {
    return ConfigurationTarget.Workspace;
  }
  if (info?.globalLanguageValue !== undefined) {
    return ConfigurationTarget.Global;
  }

  if (info?.workspaceFolderValue !== undefined) {
    return ConfigurationTarget.WorkspaceFolder;
  }
  if (info?.workspaceValue !== undefined) {
    return ConfigurationTarget.Workspace;
  }

  return ConfigurationTarget.Global;
}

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

async function runFormatters(
  formatters: FormatterConfig[],
  document: TextDocument,
  mode: "document" | "selection",
  logger: OutputChannel,
) {
  const editorConfig = workspace.getConfiguration(
    settingNames.defaultFormatter.section,
    document,
  );
  const previousDefaultFormatter = editorConfig.get<string | null>(
    settingNames.defaultFormatter.name,
  );
  const configTarget = getConfigTarget(
    editorConfig,
    settingNames.defaultFormatter.name,
  );
  const previousLanguageId = document.languageId;

  try {
    for (const formatter of formatters) {
      logger.appendLine(`Starting ${formatter.formatterId}`);

      if (formatter.languageId) {
        await languages.setTextDocumentLanguage(document, formatter.languageId);
      }

      // Don't update the config right before running ESLint since the ESLint extension
      // updates it's cache whenever the config is modified
      if (
        formatter.formatterId === "dbaeumer.vscode-eslint" &&
        mode === "document"
      ) {
        await commands.executeCommand("eslint.executeAutofix");
      } else {
        await editorConfig.update(
          settingNames.defaultFormatter.name,
          formatter.formatterId,
          configTarget,
        );

        await commands.executeCommand(
          mode === "document"
            ? "editor.action.formatDocument"
            : "editor.action.formatSelection",
        );
      }

      logger.appendLine(`Finished ${formatter.formatterId}`);
    }
  } finally {
    await editorConfig.update(
      settingNames.defaultFormatter.name,
      previousDefaultFormatter,
      configTarget,
    );

    if (previousLanguageId !== document.languageId) {
      await languages.setTextDocumentLanguage(document, previousLanguageId);
    }
  }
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
