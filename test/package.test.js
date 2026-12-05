import assert from "node:assert/strict";
import { execFile, spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { createInterface } from "node:readline";
import { setTimeout as delay } from "node:timers/promises";
import { promisify } from "node:util";
import test from "node:test";

const exec = promisify(execFile);

test("packaged plugin installs, upgrades and uninstalls in a clean OpenCode profile", { timeout: 180_000 }, async (t) => {
  const dir = await mkdtemp(path.join(tmpdir(), "easy-delivery-test-"));
  const home = path.join(dir, "home");
  const upstream = path.join(dir, "upstream");
  const configDir = path.join(home, ".config", "opencode");
  await mkdir(configDir, { recursive: true });
  await mkdir(upstream);
  const configPath = path.join(configDir, "opencode.json");
  await writeFile(configPath, JSON.stringify({
    default_agent: "plan",
    agents: { "existing-agent": { description: "Keep this agent" } },
  }));

  // No credentials, global config, application checkout, or running user service.
  const env = { HOME: home, PATH: process.env.PATH, OPENCODE_SERVER_PASSWORD: randomUUID() };
  let server, closed;
  t.after(async () => {
    if (server) {
      server.kill();
      await closed;
    }
    await rm(dir, { recursive: true, force: true });
  });
  const run = async (command, args, cwd = home) =>
    (await exec(command, args, { cwd, env, timeout: 90_000 })).stdout.trim();
  const git = (...args) => run("git", args, upstream);
  const archive = await run("npm", ["pack", "--silent", "--pack-destination", dir], process.cwd());
  await run("tar", ["-xzf", path.join(dir, archive), "--strip-components=1", "-C", upstream]);
  await git("init", "-q", "-b", "main");
  await git("config", "user.name", "Package test");
  await git("config", "user.email", "test@example.invalid");
  // Both Git revisions intentionally use the same package.json version.
  const deliveryFile = path.join(upstream, "agents", "delivery.md");
  const discoveryFile = path.join(upstream, "agents", "discovery.md");
  const deliveryPrompt = await readFile(deliveryFile, "utf8");
  const discoveryPrompt = await readFile(discoveryFile, "utf8");
  await writeFile(deliveryFile, "Previous Delivery prompt.");
  await writeFile(discoveryFile, "Previous Discovery prompt.");
  await git("add", ".");
  await git("commit", "-qm", "Previous revision");
  const target = `git+${pathToFileURL(upstream).href}`;
  await run("opencode", ["plugin", "add", target]);

  server = spawn("opencode", ["serve", "--hostname", "127.0.0.1", "--port", "0"], {
    cwd: home, env, stdio: ["ignore", "pipe", "inherit"],
  });
  closed = once(server, "close");
  const lines = createInterface({ input: server.stdout });
  let url;
  for await (const line of lines) {
    url = line.match(/server listening on (http:\/\/127\.0\.0\.1:\d+)/)?.[1];
    if (url) break;
  }
  assert.ok(url, "isolated OpenCode server started");
  const headers = { Authorization: `Basic ${Buffer.from(`opencode:${env.OPENCODE_SERVER_PASSWORD}`).toString("base64")}` };
  const inventory = async (type) => {
    const response = await fetch(`${url}/api/${type}`, { headers });
    assert.equal(response.status, 200);
    return (await response.json()).data;
  };
  // Registrations and package updates load asynchronously after the API starts.
  const specialists = ["discovery-outcome-analyst", "discovery-test-designer", "discovery-spec-reviewer",
    "delivery-architecture-reviewer", "delivery-tdd-implementer", "delivery-validator"];
  async function expectAgents(deliverySystem, discoverySystem) {
    const deadline = Date.now() + 30_000;
    let visible;
    do {
      const agents = await inventory("agent");
      const delivery = agents.find(({ id }) => id === "delivery");
      const discovery = agents.find(({ id }) => id === "discovery");
      visible = agents.map(agent => agent.id);
      const ready = deliverySystem === undefined
        ? !delivery && !discovery && specialists.every(id => !visible.includes(id))
        : delivery?.system === deliverySystem && discovery?.system === discoverySystem;
      if (ready && visible.includes("existing-agent")) {
        assert.ok(!visible.includes("easy-planner") && !visible.includes("easy-builder"));
        if (delivery) {
          for (const id of specialists) {
            const specialist = agents.find(agent => agent.id === id);
            assert.equal(specialist?.mode, "subagent", id);
            assert.equal(specialist.system, await readFile(path.join(upstream, "agents", `${id}.md`), "utf8"));
          }
        }
        for (const agent of [delivery, discovery].filter(Boolean)) {
          assert.equal(agent.mode, "primary");
          assert.equal(agent.model, undefined);
        }
        return;
      }
      await delay(100);
    } while (Date.now() < deadline);
    assert.fail(`Agent registry did not settle after ${deliverySystem ? "install/update" : "removal"}: ${visible}`);
  }
  await expectAgents("Previous Delivery prompt.", "Previous Discovery prompt.");
  await writeFile(deliveryFile, deliveryPrompt);
  await writeFile(discoveryFile, discoveryPrompt);
  await git("commit", "-qam", "Update tracks");
  await run("opencode", ["plugin", "update", target, "--server", url]);
  await expectAgents(deliveryPrompt, discoveryPrompt);

  const installedSkills = await inventory("skill");
  const ids = ["workflow-setup", "environment-setup", "agent-update"];
  for (const id of ids) {
    const expected = await readFile(path.join(upstream, "skills", id, "SKILL.md"), "utf8");
    assert.equal(installedSkills.find(skill => skill.id === id)?.content, expected);
  }
  await run("opencode", ["plugin", "remove", target]);
  await expectAgents(undefined, undefined);
  assert.ok(!(await inventory("skill")).some(skill => ids.includes(skill.id)));
  const config = JSON.parse(await readFile(configPath, "utf8"));
  assert.equal(config.default_agent, "plan");
  assert.equal(config.agents["existing-agent"].description, "Keep this agent");
});
