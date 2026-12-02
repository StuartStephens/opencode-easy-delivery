import { stat } from "node:fs/promises";
import path from "node:path";

const workflows = new Map([
  ["easy-builder", "delivery"],
  ["easy-planner", "planning"],
]);

// Check on incoming messages, not on every tool continuation. Use the active
// worktree, not the plugin's cwd or the canonical checkout.
export async function addWorkflowStatus(event, worktree) {
  const mode = workflows.get(event.agent);
  if (!mode || event.messages.at(-1)?.role !== "user") return;

  const agreement = path.join(worktree, ".opencode", `${mode}.yaml`);
  let status;
  try {
    const file = await stat(agreement);
    status = file.isFile()
      ? "File present. Read and use the existing agreement; do not repeat setup if it is usable."
      : "The path is not a file. Explain the conflict; do not overwrite it.";
  } catch (error) {
    status = error.code === "ENOENT"
      ? `File missing. In a Git worktree, begin or continue workflow-setup in ${mode} mode unless the user deferred it. Outside a repository, ask which checkout to use.`
      : `Unable to check the file (${error.code}). Report the access problem rather than treating it as missing.`;
  }
  event.system.push({ type: "text", text: `Repository workflow check: ${JSON.stringify(agreement)}. ${status}` });
}
