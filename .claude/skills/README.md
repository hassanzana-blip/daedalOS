# Installed skill packs

Skills here are vendored from upstream repos. `skills-lock.json` at the repo root
records each skill's source, upstream path, and content hash.

## coreyhaines31/marketingskills (50 skills)

Installed in full via:

```
npx skills add coreyhaines31/marketingskills -a claude-code
```

Markdown references and JSON evals only — no scripts or executables.

## AgriciDaniel/claude-seo (25 skills)

Installed **skills-only**. Upstream is a full Claude Code plugin; the parts that
were deliberately *not* installed are:

- ~55 Python scripts under `scripts/` (and their dependencies: playwright,
  weasyprint, lxml, matplotlib, google-ads, google-api-python-client, …)
- 18 sub-agents under `agents/`
- a `PostToolUse` hook that runs `validate-schema.py` on every Edit/Write

Consequence: most of these skills reference those Python scripts and sub-agents.
Without them the skills still provide methodology and guidance, but the steps
that shell out to a script or delegate to a sub-agent will not run. Treat them as
playbooks rather than automation.

To get the full plugin, install it as a plugin on a Claude Code client that
supports `/plugin` (the `/plugin` command is unavailable in remote/web sessions):

```
/plugin marketplace add AgriciDaniel/claude-seo
/plugin install claude-seo
```

### Local deviation: `seo-audit-full`

Upstream names its top-level audit skill `seo-audit`, which collides with
`seo-audit` from the marketing pack. It is installed here as **`seo-audit-full`**:

- the directory and the `name:` frontmatter field are renamed
- cross-references to it from the other claude-seo skills are repointed

Its `skills-lock.json` entry keeps the upstream `skillPath` and hash, so a hash
check will flag this one skill as modified. That is expected.

## Note on line endings

This repo sets `core.autocrlf`, so these files are checked out with CRLF. Hashes
in `skills-lock.json` are computed over the upstream LF content and may not
re-verify on a Windows checkout. Marking `.claude/skills/**` as `-text` in
`.gitattributes` would pin them if that becomes a problem.
