import {
  commands,
  ConfigurationTarget,
  languages,
  TextDocument,
  TextEdit,
  window,
  workspace,
} from "vscode";

async function runFormatters() {
  const config = workspace.getConfiguration(
    "editor",
    window.activeTextEditor?.document,
  );
  const defaultFormatter = config.get<string | null>("defaultFormatter");

  try {
    for (const formatter of [
      "vscode.typescript-language-features",
      "esbenp.prettier-vscode",
    ]) {
      await config.update(
        "defaultFormatter",
        formatter,
        ConfigurationTarget.Global,
      );

      await commands.executeCommand("editor.action.formatDocument");
    }
  } finally {
    await config.update(
      "defaultFormatter",
      defaultFormatter,
      ConfigurationTarget.Global,
    );
  }
}

export function registerFormatter() {
  languages.registerDocumentFormattingEditProvider("*", {
    async provideDocumentFormattingEdits(
      document: TextDocument,
    ): Promise<TextEdit[]> {
      await runFormatters();

      return [];
    },
  });
}
