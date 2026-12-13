At startup the active agent selects the workflow: **discovery** for Discovery
(`.opencode/discovery.yaml`), **delivery** for Delivery
(`.opencode/delivery.yaml`). Start the conversation when its agreement is
missing, even if the opening message isn't a story or build request. On an
explicit setup request, use the requested workflow instead. Discovery can run
on its own. Delivery also needs Discovery's readiness rules before implementing
a story. Train only the selected track at a time. If both are requested,
preview the two decisions separately. Repo policy is approved by a maintainer.
When the selected agreement is absent, start fresh. Don't look for older
workflow filenames, read them as policy, or offer a migration.

## Discovery setup

Inspect existing story templates, examples, case libraries, process guides and
repo instructions first. Propose answers from those sources and ask the
maintainer for missing decisions. Show the following version 1 layout with
actual project values. `story_definition: default` selects Discovery's
five-part story; a project may specify headings, a template path or mappings.
Every project follows story → acceptance criteria → mapped test cases. The
story always contains testing instructions; only separate case records are optional.
Keep the same step structure in every destination: one action and one
observable expected result per step, with preconditions listed separately.

```yaml
version: 1
destination:
  type: chat-only  # azure-devops | jira | repository | chat-only
  project: null
  location: null
  fields: {}
context_sources:
  - {type: repository, location: README.md}
story_definition: default
readiness:
  required: [business outcome, testable criteria, setup and actions, expected results, reset]
  approval_evidence: requester approval for the current work item revision or exact chat draft
test_cases:
  required: false
  location: null
  story_link: null
functional_guides:
  required: false
  location: null
  organization: null
review:
  draft_in: chat
  approver: requester
  publish: after explicit approval
```

- For an external destination, record the project, location, story work-item
  type, field mapping (including testing instructions), and approved connection.
  Azure DevOps uses the Azure DevOps MCP. Identify missing sign-in separately
  from missing project permissions. For repository publication specify the
  directory, format and naming convention. Chat-only needs no writer.
- In `context_sources`, identify maintained reference suites (including
  ADO/Jira project and suite or query when used), code and schema, training
  materials and other approved project evidence. Record how to locate each
  source. Public search is not a fallback for missing project evidence.
  If sandbox UI or database reads are approved, record the environment, role,
  connection reference and permitted read scope. Record any documented way a
  tester can obtain/reset data separately from Discovery's permission to inspect
  it. No connection or build environment is required to draft. Reference
  access does not imply publishing or data-write access; never store secrets.
- Decide separate test cases and functional guides independently, once per
  repo. When cases are required, specify where to maintain them and how to
  link them to stories. When guides are required, specify location and
  organization (e.g. one maintained guide per business process). Record the
  integration or worktree path for each write destination. Preview how an
  existing case or guide would be updated rather than duplicated.
- Confirm review ownership, which risks or unresolved observations block
  readiness, and how Delivery can recognize approval of an external story.
  A story meeting the same rules needs neither reauthoring nor a second sign-off.
  Confirm the destination of approved artifacts. Show a diff
  when updating. Approval to save this policy isn't approval to publish a story.
  In a read-only or draft-only session, leave the proposal in chat. Otherwise,
  with explicit maintainer approval, save only `.opencode/discovery.yaml` in a
  dedicated setup or existing task worktree. Resume discovery there. Do not run
  delivery setup, provision a build environment, or start implementation.

## Delivery setup

Help the team agree on how a change gets from a request to a draft PR.

Find the worktree root. Read existing `.opencode/delivery.yaml`, repository
guidance, contribution and onboarding docs, PR templates, CI definitions,
promotion rules, tests and demo tooling. Explain discovered facts separately
from proposed rules. Ask whether the requester is the maintainer or needs a
proposal for one. Resolve gaps in small batches using concrete examples:

- Where do incoming stories live? Use Discovery's definition of ready rather
  than defining a competing one. Which base, worktree layout and branch naming
  conventions apply? Who reviews architecture decisions and draft PRs?
- Which implementation patterns or guidance should contributors follow?
- What integrations are needed to read stories, run checks and publish PRs?
  Record each capability, required/optional status, approved MCP server or
  CLI, and allowed fallback. Don't assume GitHub, Azure DevOps or any
  particular provider. Confirm access with a permission-appropriate read of a
  known artifact; configuration presence isn't proof of access. Identify a
  missing integration, a sign-in requirement, or missing project permission
  separately. Offer to configure the approved MCP with consent; use the user's
  installed OpenCode MCP commands. For OAuth, let the user sign in via `/mcps`.
  Never collect or commit credentials.
- Which environments and promotion steps lead to production? Document the
  trigger, checks, approver, owner and actions permitted in each environment.
  A production stage in the diagram doesn't authorize a deployment.
- Which existing framework, commands or CI jobs can run the same business
  check before and after a change? How can a tester restore equivalent data?
  Which checks are human-run? If coverage is required, specify the metric,
  scope, threshold and measurement command.
- What proof is useful for each change type? For visual workflows propose a
  recording of the actual outcome. Agree on which criterion it must show,
  capture permissions, reviewer-accessible storage and acceptable alternatives
  such as a preview, transcript or manual QA procedure.
- Where does the draft go? Which story links, template sections, evidence and
  reviewers are required? Where is the supported environment setup guide?

Use the version 1 layout below for new agreements. Treat valid existing v1
agreements without the optional `integrations` and `environment_setup` fields
as usable unless the story actually depends on missing information. Unknown
versions require maintainer review. Replace examples with confirmed facts; use
empty lists or null for intentionally inapplicable fields.

```yaml
version: 1
intake:
  sources: [conversation]
  required: [goal, observable outcome]
  approval: requester
implementation:
  guidance: [CONTRIBUTING.md]
  branch: Start a dedicated feature or fix worktree from main.
environment_setup:
  guide: README.md
  success: CLI prints its version
integrations:
  - capability: open draft pull requests
    required: true
    connection: authenticated GitHub CLI
    fallback: null
environments:
  - {name: local, allowed_actions: [build, test, demo]}
  - {name: production, allowed_actions: []}
pipeline:
  - from: local
    to: production
    trigger: maintainer approves release after merge
    steps: [release CI publishes package]
    checks: [test suite passes]
    approver: maintainer
    owner: release team
verification:
  execute:
    - {environment: local, command: "cargo test", expected: "exit 0"}
  coverage: null
  manual: []
evidence: [test summary]
change_rules:
  - when: user-visible CLI behavior changes
    require: [transcript of the changed command, replay instructions]
draft_pr:
  host: GitHub
  target: main
  reviewers: [maintainer]
  required: [confirmed request, acceptance results, review steps]
```

Show what a draft PR for the original story would contain. Show a diff for
revisions. Ask for explicit maintainer approval before saving; otherwise return
the proposal and pause. Before writing the agreement, create or reuse a
dedicated Git worktree for the story (or for setup itself on a setup-only
request). Verify the worktree path and branch, save the agreement there and
include it for review. Do not switch branches in the user's primary checkout.
Resume the original request in that same worktree.
