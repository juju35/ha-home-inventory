# Repository guide for agents

## Commits
- Write every commit message in **English**, following **Conventional Commits**:
  `type(scope): subject` — types: `feat`, `fix`, `chore`, `docs`, `style`, `refactor`,
  `perf`, `test`, `build`, `ci`, `revert`. Subject in imperative mood, lower case,
  no trailing period, ≤ 72 chars.
- Author identity must be **juju35** (`juju35 <julienstephan29@gmail.com>`), never an assistant identity.
- Messages are checked by **commitlint** (Conventional Commits) via the pre-commit
  `commit-msg` hook; run `pre-commit install` once so the hook is active locally.
- **External contributions**: add the contributor as a commit **co-author** (their GitHub
  noreply address) **only** when they supplied a patch/PR or a translation — never for a
  mere idea or feature issue.

## Before a PR

Run npm ci, npm test, node scripts/split-frontend.mjs --check, pytest with both sets of constraints in validate.yml,
ruff check ., ruff format --check ., pre-commit run --all-files, npx jscpd . and
vulture custom_components .vulture_whitelist.py --min-confidence 60. Run scripts/screenshots.py with Playwright.
Review both themes in WebKit. Only the screenshot bot commits captures. Use neutral English examples.

## Releases

A shipped change updates CHANGELOG.md, manifest.json, const.py and HOME_INVENTORY_CARD_VERSION together.
Use SemVer, include the version in the PR title and leave tooling or documentation changes unversioned.
Only the owner dispatches Release after merge. Never push tags manually.

## Layout and conventions

Keep this repository independent. The Python integration and its AGENT.md live in custom_components/home_inventory.
Edit frontend modules in src/home-inventory-card and list them in index.js. Never commit generated frontend files.
Keep all 22 locales in sync in i18n and translations. The release includes English inline and splits the other files.
Keep the 90 px scene, status pill, outlined actions, 40 px icons and 10 px tiles. Keep ha-card mounted, preserve scroll,
skip identical redraws and retain a working mini detail toggle and visual editor. Document YAML and UI options together.
Follow the README section order. This standalone integration has no Supported integrations section or separate manual.
Use Marketplace wording. Reply to issues in the reporter's language. Do not include real inventory details in examples.
