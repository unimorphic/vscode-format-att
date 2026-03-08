import {
  commands,
  ConfigurationTarget,
  extensions,
  languages,
  Position,
  ProgressLocation,
  Range,
  TextDocument,
  TextEdit,
  window,
  workspace,
  WorkspaceConfiguration,
} from "vscode";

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

async function validateFormatters(formatters: string[]) {
  let errorMessage = "";

  if (formatters.length <= 0) {
    errorMessage = "No formatters are configured";
  } else {
    for (const formatter of formatters) {
      if (!extensions.getExtension(formatter)) {
        errorMessage = `Formatter '${formatter}' was not found`;
        break;
      }
    }
  }

  if (errorMessage) {
    const result = await window.showErrorMessage(errorMessage, "Open Settings");
    if (result) {
      await commands.executeCommand(
        "workbench.action.openSettings",
        `${settingNames.formatters.section}.${settingNames.formatters.name}`,
      );
    }

    return false;
  }

  return true;
}

async function runFormatters(
  formatters: string[],
  document: TextDocument,
  mode: "document" | "selection",
) {
  const editorConfig = workspace.getConfiguration(
    settingNames.defaultFormatter.section,
    document,
  );
  const defaultFormatter = editorConfig.get<string | null>(
    settingNames.defaultFormatter.name,
  );
  const configTarget = getConfigTarget(
    editorConfig,
    settingNames.defaultFormatter.name,
  );

  try {
    for (const formatter of formatters) {
      await editorConfig.update(
        settingNames.defaultFormatter.name,
        formatter,
        configTarget,
      );

      await commands.executeCommand(
        mode === "document"
          ? "editor.action.formatDocument"
          : "editor.action.formatSelection",
      );
    }
  } finally {
    await editorConfig.update(
      settingNames.defaultFormatter.name,
      defaultFormatter,
      configTarget,
    );
  }
}

export function registerFormatter() {
  return languages.registerDocumentRangeFormattingEditProvider("*", {
    async provideDocumentRangeFormattingEdits(
      document: TextDocument,
      range: Range,
    ): Promise<TextEdit[]> {
      const extensionConfig = workspace.getConfiguration(
        settingNames.formatters.section,
        document,
      );
      const formatters = extensionConfig.get<string[]>(
        settingNames.formatters.name,
        [],
      );

      if (!(await validateFormatters(formatters))) {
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
          ),
      );

      return [];
    },
  });
}
