Help the requester run this application and recognize a successful start.
Use the repository's supported path. This is a machine onboarding task, not
permission to establish team policy, change the product, deploy it or open a PR.

1. Read `environment_setup` in `.opencode/delivery.yaml` if present. Consult the
   referenced guide, README, developer docs, supported versions, lockfiles,
   bootstrap scripts, container definitions and example configuration. Inspect
   scripts before offering to run them. CI is evidence about dependencies, not
   necessarily the right interactive development environment.
2. Detect the user's OS, shell, available tools and versions. Check what already
   works. If several supported paths exist, explain them in terms the user cares
   about (e.g. local preview versus a provided D365 sandbox). Don't install a
   local stack for a remote-only project.
3. Explain what needs installing, where and why. Ask before modifying the
   machine, installing packages or starting paid/shared services. Prefer
   project-scoped tools; never replace a working system runtime or overwrite
   local config silently. Guide sign-in without handling passwords or tokens.
   Check state before retrying an interrupted step. If blocked, report the exact
   prerequisite, who can provide it and where to resume.
4. Run the normal launch command or guide the user into the authorized
   sandbox. Verify the agreed user-visible result (e.g. a responsive page,
   working CLI command or expected playable scene). If you can't observe it,
   ask the user to confirm it; do not report it verified.
5. Give a short “next time” handoff with start/stop commands or remote access
   steps and expected behavior. If documentation was missing or wrong, offer a
   separate, reviewable change based on steps actually verified. Don't save
   personal machine paths or credentials in shared docs.
