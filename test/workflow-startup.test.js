import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { addWorkflowStatus } from "../src/workflow-startup.js";

test("startup checks only the active agent's agreement, independently of the prompt", async (t) => {
  const worktree = await mkdtemp(path.join(tmpdir(), "easy-startup-"));
  t.after(() => rm(worktree, { recursive: true, force: true }));
  async function instructions(agent, role = "user") {
    const event = { agent, messages: [{ role, content: "Hello" }], system: [] };
    await addWorkflowStatus(event, worktree);
    return event.system.map(part => part.text).join("");
  }
  assert.equal(await instructions("build"), "");
  assert.equal(await instructions("easy-builder", "tool"), "");
  assert.match(await instructions("easy-planner"), /File missing.*workflow-setup in planning mode/);
  assert.match(await instructions("easy-builder"), /File missing.*workflow-setup in delivery mode/);

  const config = path.join(worktree, ".opencode");
  await mkdir(config);
  await writeFile(path.join(config, "planning.yaml"), "version: 1\n");
  assert.match(await instructions("easy-planner"), /planning\.yaml.*File present/);
  assert.match(await instructions("easy-builder"), /delivery\.yaml.*File missing/);
  await writeFile(path.join(config, "delivery.yaml"), "version: 1\n");
  await rm(path.join(config, "planning.yaml"));
  assert.match(await instructions("easy-builder"), /delivery\.yaml.*File present/);
  assert.match(await instructions("easy-planner"), /planning\.yaml.*File missing/);

  await mkdir(path.join(config, "planning.yaml"));
  assert.match(await instructions("easy-planner"), /not a file.*do not overwrite/);
});
