import path from "node:path";
import { fileURLToPath } from "node:url";
import { readAndValidateAll } from "./validate.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const DEFAULT_REPO_ROOT = path.resolve(__dirname, "../..");
export const DEFAULT_CATALOG_DIR = path.join(DEFAULT_REPO_ROOT, "catalog");

export function loadCatalogue(options = {}) {
  const catalogDir = options.catalogDir || DEFAULT_CATALOG_DIR;
  const overrides = {};
  if (options.skillsPath || process.env.BUILDKRE_CATALOG_SKILLS) {
    overrides.skillsPath = options.skillsPath || process.env.BUILDKRE_CATALOG_SKILLS;
  }
  return readAndValidateAll(catalogDir, overrides);
}

export {
  validateSkillsCatalog,
  validateToolsCatalog,
  validateMcpCatalog,
  validateCompatibilityCatalog,
  validateApplicationsCatalog,
  readAndValidateAll,
} from "./validate.mjs";
