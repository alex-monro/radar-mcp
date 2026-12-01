// One source of truth for the version. npm always ships package.json even
// though "files" only lists build/, so from build/version.js this resolves
// to the installed package's own package.json.
//
// Read at import time, not hardcoded, so it can never drift from the version
// npm actually published.

import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const pkg = require("../package.json") as { version: string };

export const VERSION = pkg.version;
