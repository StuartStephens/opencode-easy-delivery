import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { Plugin } from "@opencode/plugin";
import { addWorkflowStatus } from "./workflow-startup.js";

const skills = [
  {
    id: "workflow-setup",
    name: "Workflow Setup",
    description: "Train a track on the repository's Discovery readiness or Delivery and validation rules.",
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

// Subagents stay out of the primary agent selector but remain discoverable
// to the orchestrators through the subagent tool.
const agents = [
  ["discovery", "Discovery", "primary", "Turn a business outcome into an approved, testable Discovery Package."],
  ["delivery", "Delivery", "primary", "Check Discovery readiness and deliver a verified change and QA package in a draft PR."],
  ["discovery-outcome-analyst", "Outcome Analyst", "subagent", "Clarify outcomes, scope and business decisions for Discovery."],
  ["discovery-test-designer", "Test Designer", "subagent", "Trace criteria to executable tests using the approved sources."],
  ["discovery-spec-reviewer", "Specification Reviewer", "subagent", "Check a candidate package against repository Discovery rules."],
  ["delivery-architecture-reviewer", "Architecture Reviewer", "subagent", "Review the affected system and test seams before implementation."],
  ["delivery-tdd-implementer", "TDD Implementer", "subagent", "Implement an accepted criterion using baseline and post-change evidence."],
  ["delivery-validator", "Validation Reviewer", "subagent", "Independently verify and assemble criterion-linked QA evidence."],
];

export default Plugin.define({
  id: "opencode-easy-delivery",
  async setup(ctx) {
    const agentDefinitions = await Promise.all(agents.map(async ([id, name, mode, description]) => ({
      id, name, mode, description,
      system: await readFile(new URL(`../agents/${id}.md`, import.meta.url), "utf8"),
    })));
    const definitions = await Promise.all(skills.map(async (skill) => {
      const path = fileURLToPath(new URL(`../skills/${skill.id}/SKILL.md`, import.meta.url));
      return { ...skill, path, content: await readFile(path, "utf8") };
    }));

    await ctx.skill.transform((editor) => {
      for (const definition of definitions) editor.add(definition);
    });
    await ctx.agent.transform((editor) => {
      for (const { id, ...definition } of agentDefinitions) {
        editor.update(id, agent => { Object.assign(agent, definition); });
      }
    });
    await ctx.session.hook("context", (event) => addWorkflowStatus(event, ctx.location.project.directory));
  },
});
