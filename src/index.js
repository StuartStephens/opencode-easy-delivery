import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { Plugin } from "@opencode/plugin";

const skills = [
  {
    id: "workflow-setup",
    name: "Workflow Setup",
    description: "Define a repository's story, integrations, environments, testing and draft PR requirements.",
  },
  {
    id: "environment-setup",
    name: "Environment Setup",
    description: "Help someone install or access the development environment and actually run this application.",
  },
  {
    id: "agent-update",
    name: "Agent Update",
    description: "Check the installed Easy Delivery package and guide a consent-based update.",
  },
];

export default Plugin.define({
  id: "opencode-easy-delivery",
  async setup(ctx) {
    const system = await readFile(new URL("../agents/easy-builder.md", import.meta.url), "utf8");
    const definitions = await Promise.all(skills.map(async (skill) => {
      const path = fileURLToPath(new URL(`../skills/${skill.id}/SKILL.md`, import.meta.url));
      return { ...skill, path, content: await readFile(path, "utf8") };
    }));

    await ctx.skill.transform((editor) => {
      for (const definition of definitions) editor.add(definition);
    });
    await ctx.agent.transform((editor) => {
      editor.update("easy-builder", (agent) => {
        agent.name = "Easy Builder";
        agent.mode = "primary";
        agent.description = "Take a story to a draft pull request with project-specific proof.";
        agent.system = system;
      });
    });
  },
});
