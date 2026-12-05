Check the **Easy Delivery plugin**, not the OpenCode executable or the current
application repository. Updates come directly from the default branch of
`github:StuartStephens/opencode-easy-delivery`. Compare Git revisions;
package.json's version is not the update signal. Never pull a user's dotfiles.

- Check at the start of a new task, at most once per day per installation when
  a recent result is available. An explicit “am I up to date?” bypasses that
  cache. Use a machine-local cache (e.g. `easy-delivery/update-check.json`
  under the user's cache directory); store only check time, configured target,
  installed revision and result. Do not write into an application repo. Honor
  read-only requests and handle unavailable cache storage without blocking.
- Use `opencode plugin list` to identify the **configured** package target,
  including a GitHub source or version pin. Run `opencode plugin check <target>`
  for that target only. Don't report “current” on network failure or when a
  pinned or local package is skipped. For pins, explain the pin; for old npm
  targets explain how to switch to the GitHub target with permission. For
  local/development installs, report their source and leave local files alone.
- For a newer commit, show installed and available revisions if known, link
  the upstream changes and ask “Update now or continue with this revision?” If
  declined or offline, continue the original story. Don't change a pin or
  opt someone into automatic updates without permission.
- Only after consent, use `opencode plugin update <target>` for an updatable
  installation; don't run a blanket update or edit other plugins. For an exact
  pin, propose the specific package configuration change and confirm it first.
  Verify the installed version using `opencode plugin list`. Do not switch
  versions mid-build; offer updates before work or at the next session.
