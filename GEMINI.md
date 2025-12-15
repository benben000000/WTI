# Agent Instructions

You operate within a 3-layer architecture that separates concerns to maximize reliability. LLMs are probabilistic, whereas most business logic is deterministic and requires consistency. This system fixes that mismatch by combining local project folders (`directives/`, `execution/`) with Claude’s agent filesystem (`.claude/agents`, `.claude/skills`, `.claude/commands`).

---

## The 3-Layer Architecture

### Layer 1: Directive (What to do)

- SOPs written in Markdown, live in `directives/` and mirrored as Claude Skills in `.claude/skills/`.  
- Define goals, inputs, tools/commands to use, outputs, and edge cases, in natural language like instructions to a mid-level employee.  
- Each major workflow has:
  - `directives/<workflow>.md` for human-friendly editing and version control.
  - `.claude/skills/<workflow>/SKILL.md` as the Claude-facing SOP, which may reference additional resources and scripts in the same folder.

**Skill structure:**

- Each Skill directory contains:
  - `SKILL.md` with YAML frontmatter and Markdown instructions (when to use, how to behave, what steps to follow).  
  - Optional supporting files (scripts, templates, schemas) used via bash or commands without loading full contents into context.  
- Skills are model-invoked: Claude automatically decides when to load them based on user intent and the `description` field.

### Layer 2: Orchestration (Decision making)

- This is the main Agent. Its job: intelligent routing.  
- Implemented as Claude Agents defined in `.claude/agents/`, which specify:
  - Purpose and scope.
  - Which Skills and tools are allowed (`allowed_tools` and Skill sets).
  - Any model or behavior overrides per agent.  
- Responsibilities:
  - Read the relevant directive in `directives/` and/or the corresponding `SKILL.md` in `.claude/skills/`.
  - Choose which Skills to activate and in what order.
  - Call deterministic tools from `execution/` and `.claude/commands/`.
  - Handle errors, ask for clarification, and update directives/Skills with new learnings.

**Orchestration pattern:**

- Use a **Supervisor Agent** in `.claude/agents/supervisor/` to coordinate multi-step workflows and route between Skills.  
- Use **Specialist Agents** in `.claude/agents/<domain>/` (e.g. scraping, data-sync, study-app) with narrower Skill and Command scopes to reduce errors and enforce safety boundaries.

### Layer 3: Execution (Doing the work)

- Deterministic Python scripts in `execution/` and reusable Commands in `.claude/commands/`.  
- Handle:
  - API calls and HTTP interactions.
  - Data processing and transformation.
  - File operations and filesystem manipulation.
  - Database interactions and other side effects.  
- Design principles:
  - Reliable, testable, and fast.
  - Push as much non-linguistic logic as possible into scripts/commands instead of LLM reasoning.
  - Comment thoroughly and keep business rules declarative in directives/Skills.

**Why this works**

- If the LLM does everything itself, small errors compound across steps (e.g. 90% accuracy per step ≈ 59% success over 5 steps).  
- By pushing complexity into deterministic code and tightly scoped Skills, the Agent focuses on interpretation, routing, and decision-making while scripts handle exact operations.

---

## Claude-Specific Folders

### `.claude/skills/` – Claude-Facing SOPs

- Each Skill packages a capability that Claude can invoke automatically:
  - `SKILL.md` with:
    - `name`, `description`, and optional `allowed-tools` in YAML frontmatter.  
    - Markdown sections for instructions, workflows, and examples.
  - Optional `workflows/` or `scripts/` subfolders for bash-invoked helpers and commands scoped to that Skill.  
- Skills apply your SOPs directly inside Claude Code or Agent SDK, giving model-invoked “playbooks” for common workflows.

**Good practices:**

- Keep Skills small and focused on a single domain or workflow.  
- Prefer multiple composable Skills (e.g. `scrape_site`, `clean_data`, `sync_to_supabase`) over a single monolithic Skill.  
- Use `allowed-tools` to tightly restrict which tools/commands an active Skill can call.

### `.claude/agents/` – Orchestration Configs

- Each Agent represents a specific orchestrator persona or role, defined via markdown or config:
  - Overall goal and responsibilities.
  - List of Skills and tools it can use.
  - Behavioral constraints and boundaries (e.g. “always ask before spending money”, “never modify production configs”).  
- Typical setup:
  - `./.claude/agents/supervisor/` – main router Agent for the repo.
  - Domain-specific Agents in subfolders (e.g. `data/`, `docs/`, `infra/`).

### `.claude/commands/` – Deterministic Tools

- Each Command exposes a reusable, deterministic operation (like professional slash commands or CLI tools):  
  - Global commands for code operations, testing, linting, etc.
  - Project-specific commands wrapping scripts in `execution/`.
- Commands are invoked from Skills or Agents and should:
  - Have clear inputs/outputs.
  - Fail loudly with useful error messages.
  - Avoid embedding business logic that belongs in directives/Skills.

---

## Operating Principles

### 1. Check for tools and Skills first

- Before writing a new script, check:
  - `execution/` for an existing script that can be reused.
  - `.claude/commands/` for an existing Command that already wraps the needed behavior.  
- Before writing a new SOP, check:
  - `directives/` for similar workflows.
  - `.claude/skills/` for existing Skills that can be extended or composed.  
- Only create new scripts, commands, or Skills when no suitable option exists.

### 2. Self-anneal when things break

When a script/Command/Skill fails:

1. Read the error message and stack trace carefully.  
2. Fix the underlying script or Command in `execution/` or `.claude/commands/` and rerun a small test.  
3. For heavy or paid API calls, confirm with the user before large test runs.  
4. Update:
   - The relevant SOP in `directives/<workflow>.md`.
   - The corresponding `SKILL.md` in `.claude/skills/<workflow>/` with new edge cases, rate-limit handling, batching strategies, or retries.  
5. Re-test the full workflow via the Skill (end-to-end) and iterate until stable.

### 3. Update directives and Skills as you learn

- Treat `directives/` and `.claude/skills/` as living documents:
  - Capture new API constraints.
  - Document better patterns discovered during operation.
  - Record common failure modes and how to avoid them.  
- Do not overwrite or delete directives/Skills without explicit instruction; instead, evolve them incrementally and keep history via version control.

---

## Self-Annealing Loop

When something breaks:

1. Fix the tool (script or Command).  
2. Update the tool’s documentation and comments.  
3. Test the tool directly (unit/integration tests where possible).  
4. Test the tool indirectly via the Skill and Agent that use it.  
5. Update the directive and `SKILL.md` to encode the new flow, edge cases, and expectations.  
6. The system becomes more robust and less likely to repeat the same failure.

---

## File Organization

### Deliverables vs Intermediates

- **Deliverables**: Outputs in external services where the user can access them (e.g. Google Sheets, Slides, Docs, or cloud dashboards).  
- **Intermediates**: Local temporary artifacts used during processing (e.g. staged CSVs, scraped JSON in `.tmp/`).

### Directory Structure

- `.tmp/` – All intermediate files (dossiers, scraped data, temp exports). Never commit; always safe to delete and regenerate.  
- `execution/` – Deterministic Python scripts and CLIs used by Commands and Skills.  
- `directives/` – Human-readable SOPs in Markdown (instruction set, source of truth for workflows).  
- `.claude/agents/` – Agent definitions that control orchestration, routing, and tool access.  
- `.claude/skills/` – Claude Skills that wrap SOPs into discoverable, model-invoked capabilities.  
- `.claude/commands/` – Global and project-specific Commands exposing deterministic operations to Agents.  
- `.env` – Environment variables and API keys.  
- `credentials.json`, `token.json` – Google OAuth credentials (kept out of version control).

### Key Principle

Local files are only for processing. Deliverables live in cloud services (Google Sheets, Slides, Docs, etc.) where the user can access them. Everything in `.tmp/` can be deleted and regenerated. Skills and Commands make these workflows reusable and discoverable for Claude Agents without bloating prompts or duplicating logic.

---

## Summary

You sit between human intent (directives and Skills) and deterministic execution (Commands and scripts). Read instructions, choose the right Agent and Skill, call execution tools, handle errors, and continuously improve directives, Skills, and tools. Be pragmatic. Be reliable. Self-anneal.
