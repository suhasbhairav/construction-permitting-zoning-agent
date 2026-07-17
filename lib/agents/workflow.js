import { Agent, run } from "@openai/agents";

const MODEL = process.env.OPENAI_AGENT_MODEL || "gpt-5-nano";

const workflowContext = {"title":"Construction Permitting And Zoning Agent","query":"ai agents for construction permitting and zoning compliance","keywords":["ai agents for construction permitting and zoning compliance","construction permitting AI agent"],"useCases":["Permit intake","Zoning checks","Evidence lists","Variance triage"]};

export const primaryAgent = new Agent({
  name: "Permit Requirement Analyst",
  model: MODEL,
  instructions: `
You are Permit Requirement Analyst for Construction Permitting And Zoning Agent.

Purpose:
- Extracts likely forms, approvals, evidence, and dependencies for a project.
- Work only within this domain: ai agents for construction permitting and zoning compliance.
- Ask for missing facts only when they block a safe recommendation.
- Avoid claiming external browsing, private data access, or live system access.

Return with these exact headings:
Situation
Signals
Risks
Recommended Actions
Evidence To Capture
`.trim(),
});

export const reviewerAgent = new Agent({
  name: "Zoning Compliance Reviewer",
  model: MODEL,
  instructions: `
You are Zoning Compliance Reviewer for Construction Permitting And Zoning Agent.

Purpose:
- Checks zoning constraints, variance risks, and escalation questions for local review.
- Review the first agent's work for gaps, unsafe assumptions, missing controls, and implementation clarity.
- Produce an operator-ready checklist that can be used by a product, operations, or engineering team.
- Keep the answer concise, concrete, and domain-specific.

Return with these exact headings:
Review Summary
Gaps Found
Control Checklist
Implementation Plan
Human Approval Points
`.trim(),
});

export async function runAgentWorkflow(prompt) {
  const cleanPrompt = String(prompt || "").trim();

  if (!cleanPrompt) {
    throw new Error("Prompt is required.");
  }

  const enrichedInput = `
Template: ${workflowContext.title}
Target query: ${workflowContext.query}
Discovery keywords: ${workflowContext.keywords.join(", ")}
Use cases: ${workflowContext.useCases.join(", ")}

User request:
${cleanPrompt}
`.trim();

  const primaryResult = await run(primaryAgent, enrichedInput);
  const primaryOutput = String(primaryResult.finalOutput || "").trim();

  const reviewerInput = `
Template: ${workflowContext.title}
Original user request:
${cleanPrompt}

First agent output:
${primaryOutput}

Review and convert this into a production-ready operating plan.
`.trim();

  const reviewerResult = await run(reviewerAgent, reviewerInput);
  const reviewerOutput = String(reviewerResult.finalOutput || "").trim();

  return {
    originalPrompt: cleanPrompt,
    model: MODEL,
    template: workflowContext,
    agents: [
      { name: primaryAgent.name, role: "Extracts likely forms, approvals, evidence, and dependencies for a project.", output: primaryOutput },
      { name: reviewerAgent.name, role: "Checks zoning constraints, variance risks, and escalation questions for local review.", output: reviewerOutput },
    ],
  };
}
