# VS Code - Format All The Things

VS Code extension which provides multiple formatting features

## Install

[VS Code Extension Marketplace](https://marketplace.visualstudio.com/items?itemName=vscode-format-att)

## Features

### Document Formatter

Document formatter which runs multiple formatters in sequence configured via the `vscode-format-att.formatters` setting.

### Usage

1. Configure the `vscode-format-att.formatters` setting in the VS Code settings (see below)
1. Right click in a document and select `Format Document With...` or `Format Selection With...`
1. Either select the `Format ATT` formatter to run the formatter or `Configure Default Formatter...` and then `Format ATT` to set it as the default formatter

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

\*note the [ESLint limitation](#eslint-limitation) below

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

#### ESLint Limitation

The ESLint VS Code formatter currently has inconsistent behavior when used with this document formatter. This is due to the ESLint extension updating it's cache when the VS Code config is modified, which this formatter relies on to switch the current formatter.

Workaround: TODO

## Thanks

Thanks to the following extensions that were used as inspiration

- https://github.com/jota0222/MultiFormatterVSCode

## License

MIT
