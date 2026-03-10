const fs = require("fs");

let readmeFileContent = fs
  .readFileSync(__dirname + "/../README.md")
  .toString("utf-8");

readmeFileContent = readmeFileContent.substring(
  readmeFileContent.indexOf("## Features"),
);

fs.writeFileSync(__dirname + "/../README.md", readmeFileContent, "utf-8");

fs.rmSync(__dirname + "/../out", { recursive: true, force: true });
