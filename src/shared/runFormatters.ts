import {
  commands,
  ConfigurationTarget,
  languages,
  OutputChannel,
  TextDocument,
  workspace,
  WorkspaceConfiguration,
} from "vscode";

export interface FormatterConfig {
  formatterId: string;
  languageId?: string;
}

export const formatModes = ["document", "selection"] as const;

export type FormatModes = (typeof formatModes)[number];

const settingNames = {
  defaultFormatter: { section: "editor", name: "defaultFormatter" },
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

export async function runFormatters(
  formatters: FormatterConfig[],
  document: TextDocument,
  mode: FormatModes,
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

      // Run the ESLint command directly to avoid updating the config since the
      // ESLint extension updates it's cache whenever the config is modified
      if (
        formatter.formatterId === "dbaeumer.vscode-eslint" &&
        mode === "document"
      ) {
        // https://github.com/microsoft/vscode-eslint/blob/8421c5d781318975210ed29dacd8b5716663cbf2/client/src/client.ts#L366
        await commands.executeCommand("eslint.applyAllFixes", {
          uri: document.uri.toString(),
          version: document.version,
        });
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
