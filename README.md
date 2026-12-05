# OpenCode Easy Delivery

Give **Easy Planner** a business outcome or an existing story ID. You don't need
to know the screens or test data. Planner uses your team's approved sources
to design a test before finalizing the story: where to start, what to do,
what should change, and how to repeat it. If a role-specific button or eligible
record can't be confirmed, it gives the last verified step and a focused
sandbox check rather than guessing.

Give **Easy Builder** the approved story when you want to deliver it. It takes
the same inputs and expected results into the project's tests, checks the
baseline before changing behavior, and reruns the check after implementation.
The draft PR reports what passed, what failed, and what still needs a person
or environment to verify.

## Install and try it

You need [OpenCode v2](https://opencode.ai/docs/) (tested with 2.4.2) and a
connected model for conversations. No personal dotfiles, model subscription
from a particular provider, or changes to your default agent are required.

After the first npm release:

```text
opencode plugin add @stuartstephens/opencode-easy-delivery
opencode plugin list
```

To install the merged code directly from GitHub, including before the first
npm release, use this instead. Choose **one** install source:

```text
opencode plugin add github:StuartStephens/opencode-easy-delivery
```

From the application repo, select **Easy Planner** or **Easy Builder** in an
interactive OpenCode session. They come in the same install. To author a story
without changing any files or work items:

```text
opencode run --agent easy-planner "Draft only, in chat: I need export dates to include their time zone so I can compare incidents. I don't know the click path. Use the approved sources to design the test and flag any step that needs sandbox verification. Do not publish or start delivery."
```

For a read-only first look at delivery:

```text
opencode run --agent easy-builder "Check whether this project is configured. What should I do first? Don't edit files or publish anything."
```

### Two independent workflows

| Select | Agreement at the repository root | Outcome |
| --- | --- | --- |
| Easy Planner (`easy-planner`) | `.opencode/planning.yaml` | A reviewed story in chat, Azure DevOps (via its MCP), Jira, or a repository document. Separate cases and functional guides are independent project policies. Every story has testing instructions. |
| Easy Builder (`easy-builder`) | `.opencode/delivery.yaml` | Implemented changes, verification and a draft PR under the project's delivery rules. |

On the first message to either agent, even **“Hello”**, the plugin checks for
that agent's agreement in the active worktree. A missing agreement starts
Workflow Setup before an update offer; an existing agreement is reused.
A maintainer approves each agreement independently.
If planning is unconfigured during a draft-only session, setup is proposed in
chat. Story authors do not need the application installed. When you want to
deliver an approved story, give Easy Builder the story link/ID and linked
artifacts, or paste the approved chat handoff. Story approval does not start it.

| Ask Easy Builder | What happens |
| --- | --- |
| “Help our team set up this project.” | **Workflow Setup** inspects existing docs, tests and pipelines. A maintainer approves a `.opencode/delivery.yaml` defining story requirements, expected integrations, environments, checks and proof. Later stories reuse it. |
| “I don't know how to run this app.” | **Environment Setup** checks the supported setup and your machine or sandbox access. It guides installation and verifies an observable result, or tells you what's blocking it. |
| “Here's the story. Deliver it for review.” | The agent agrees on acceptance criteria, creates or reuses a dedicated Git worktree (a separate checkout for the story), and implements and tests there before opening or updating one draft PR. Your primary checkout stays on its current branch. |
| “Is Easy Delivery up to date?” | **Agent Update** checks the package (not your project) and offers to update with your consent. |

The team agreement belongs in the application repo. Personal connections and
secrets belong on the user's machine. The presence of a production pipeline
never authorizes the agent to merge or deploy.

### Update or uninstall

For the bare npm package name, check and install updates explicitly:

```text
opencode plugin check @stuartstephens/opencode-easy-delivery
opencode plugin update @stuartstephens/opencode-easy-delivery
opencode plugin remove @stuartstephens/opencode-easy-delivery
```

The last command is **uninstall**. For a Git install, use its configured Git
target instead. A full SHA or exact npm version is pinned. Remove that target
and install the desired release when you choose to move. Removing the plugin
doesn't remove team agreements, project code, or draft PRs.

If you already have an `easy-builder` prototype, try this package in a separate
OpenCode profile first. After verifying it, retire the duplicate local agent and
its old `project-setup` skill. The plugin does not migrate or delete dotfiles.

## Develop and verify

Use Node.js 24+, npm, Git, `tar`, and the OpenCode CLI on PATH. In this checkout:

```text
npm ci
npm test
```

The smoke test packs the actual distributable, uses disposable Git revisions
as a package source, and exercises OpenCode's install, update and removal in
an isolated profile. It checks both primary agents, all three skill bodies and an
unrelated user's existing config. No model credentials or paid request needed.
For behavior changes, [exercise both agents with disposable stories](test/story-workflows.md)
without connecting a real tracker.

`src/index.js` registers the Markdown under `agents/` and `skills/`.
This repo uses [chat-only planning](.opencode/planning.yaml) and a separate
[delivery agreement](.opencode/delivery.yaml).

## Maintainers: cut a release

1. Squash-merge changes with a conventional PR title (`feat:`, `fix:`, or
   `feat!:` for a breaking change). CI verifies the packaged plugin.
2. Release Please maintains a release PR on `main` with a version bump and
   changelog. **Merge that PR when ready to release.** The same workflow
   creates the version tag and GitHub Release, then publishes the matching
   tagged package to npm. No manual tag or long-lived publish token.
3. For a failed publish, use the existing tag and retry the failed Actions
   job after correcting npm access. Don't create a second version to retry.

**One-time publisher setup:** Enable GitHub Actions to create PRs on this
repo. Confirm ownership of the `@stuartstephens` npm scope before release.
For a new package that doesn't have publisher settings yet, an authenticated
npm owner must bootstrap the first publish from the *verified release tag*:
`npm publish --access public`. Configure npm
[trusted publishing](https://docs.npmjs.com/trusted-publishers/) for
`StuartStephens/opencode-easy-delivery`, workflow **`release.yml`**, permitting
direct publish. With an npm CLI supporting `npm trust`, the owner can run:

```text
npm trust github @stuartstephens/opencode-easy-delivery --repository StuartStephens/opencode-easy-delivery --file release.yml --allow-publish
```

Subsequent releases use GitHub-hosted runners and npm OIDC. Before npm is
configured, a GitHub tag is installable directly, but it does not mean that
version has reached npm.
