# VS Code - Format All The Things

VS Code extension which provides multiple formatting features

## Install

[VS Code Extension Marketplace](https://marketplace.visualstudio.com/items?itemName=vscode-format-att)

## Features

### Multi Formatter

Formatter which runs multiple formatters in sequence configured via the `vscode-format-att.formatters` setting

#### Usage

- Configure the `vscode-format-att.formatters` setting in the VS Code settings (see below)
- Right click in a document and select `Format Document With...` or `Format Selection With...`
- Either select the `Format ATT` formatter to run the formatter or `Configure Default Formatter...` and then `Format ATT` to set it as the default formatter

#### Formatters Setting

VS Code setting `vscode-format-att.formatters`. Accepts a list of formatter ids or objects in the form `{ "formatterId": string, "languageId": string }` when there are multiple languages in a single file.

Formatter ids can be found via the `editor.defaultFormatter` setting.
Language ids can be found via the New Text File command and clicking the "Select a language" link.

##### Examples

ESLint & Prettier

```json
"vscode-format-att.formatters": [
  "dbaeumer.vscode-eslint",
  "esbenp.prettier-vscode"
]
```

TypeScript Specific

```json
"[typescript]": {
  "vscode-format-att.formatters": [
    "vscode.typescript-language-features",
    "esbenp.prettier-vscode"
  ]
}
```

Multi Language

```json
"vscode-format-att.formatters": [
  { "formatterId": "vscode.typescript-language-features", "languageId": "typescript" },
  { "formatterId": "vscode.html-language-features", "languageId": "html" }
]
```

\*note this is only required for multiple languages in a single file

### Format Command

Command which runs a formatter configured in the keyboard shortcuts

#### Usage

- Open the keyboard shortcuts json file using the `Open Keyboard Shortcuts (JSON)` command
- Add a new keybinding using the `Define Keybinding` button in the bottom right
- Change the `command` value to `vscode-format-att.format`
- Add `args` in the form `"args": { "formatterId": string, "mode": "selection" | undefined }`
  - Formatter ids can be found via the `editor.defaultFormatter` setting

#### Keyboard Shortcuts Examples

Prettier - Format Selection

```json
{
  "key": "ctrl+m ctrl+m",
  "command": "vscode-format-att.format",
  "when": "editorTextFocus",
  "args": { "formatterId": "esbenp.prettier-vscode", "mode": "selection" }
}
```

Multi Formatter - Format Document

```json
{
  "key": "ctrl+m ctrl+m",
  "command": "vscode-format-att.format",
  "when": "editorTextFocus",
  "args": { "formatterId": "unimorphic.vscode-format-att" }
}
```

## Thanks

Thanks to the following extensions that were used as inspiration

- https://github.com/jota0222/MultiFormatterVSCode

## License

MIT
