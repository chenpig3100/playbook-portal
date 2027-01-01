export type Item = Record<string, string>
export type State = {
  project: Item
  items: Item[]
  logs: { time: string; action: string; before: Item; after: Item }[]
}

export const stages = [
  'Research and Discovery',
  'Engineering Playbook',
  'Context and Memory Engineering',
  'AI Development Infrastructure',
]

export const phases = [
  'Engineering Foundation',
  'Anti-Slop and Quality Governance',
  'Context and Memory Engineering',
  ...stages.slice(1),
]

export const goals = [
  'Understand how reusable engineering standards and project initialization frameworks are designed.',
  'Understand how engineering standards can be transformed into executable and enforceable quality controls.',
  'Understand how AI agents maintain project continuity across sessions and context limitations.',
  'Establish reusable engineering standards and prevent AI-generated software quality degradation.',
  'Establish project continuity independently of AI chat sessions.',
  'Integrate engineering standards, project memory, and AI agent workflows.',
]

export const milestones = [
  'Complete comparative research and approve the Engineering Playbook architecture.',
  'Engineering Playbook v1.0',
  'Persistent Project Memory v1.0',
  'Personal AI Development Framework v1.0',
]

export const method =
  'Investigate the problem, architecture, practical workflow, enforcement, persistence, dependencies, portability, limitations, licensing and adoption. L1 • Review documentation and principles. L2 • Analyze structure and mechanisms. L3 • Clone, run, test and evaluate limitations.'

export const instructions =
  'Treat the roadmap as authoritative. Research before implementation. Never assume completion without evidence. Explain relevant concepts, architecture and decisions. Cite original docs and source code. Separate verified facts from recommendations and assumptions. Include practical examples and exercises. Analyze limitations, trade-offs and maintenance costs. Produce specified deliverables and record findings. Avoid unnecessary infrastructure. Obtain approval for major architectural decisions.'

export const scope = [
  'Universal engineering standards|Project-specific standards|Technology-specific profiles|Repository organization|Agent instruction management|Project initialization|Code review standards|Engineering governance',
  'Spec-Driven Development|Requirement validation|Acceptance criteria|Definition of Done|Software quality baselines|Deterministic guardrails|Automated testing|Mutation testing|Architecture validation|Security scanning|Quality gates|Evidence-based verification|AI permission management|CI/CD governance',
  'Context window limitations|Context compaction|Persistent memory|Structured project state|Session lifecycle|Agent checkpointing|Architecture Decision Records|Knowledge retrieval|RAG|Vector databases|MCP|Context orchestration|Multi-agent state synchronization',
]

export const standard = [
  'Not Started',
  'In Progress',
  'Blocked',
  'In Review',
  'Verified',
  'Completed',
]

export const kinds = [
  'Research',
  'Learning',
  'Task',
  'Deliverable',
  'Handoff',
]

export const adoptions = ['Adopt', 'Adapt', 'Reject']

export const statuses = (kind: string) =>
  kind === 'Handoff'
    ? ['Recorded', 'Reviewed']
    : kind === 'Deliverable'
      ? ['Not Started', 'Draft', 'Approved']
      : standard

export const done = (x: Item) => x.status === 'Completed'
export const lines = (s = '') =>
  s
    .split('\n')
    .map((t) => t.trim())
    .filter(Boolean)
export const approved = (x: Item) =>
  ['Verified', 'Approved'].includes(x.status)
export const links = (s = '') => s.split(',').filter(Boolean)

export const initial: State = {
  project: {
    id: 'Project',
    name: 'Engineering Playbook',
    version: '1.0',
    description:
      'Develop a reusable, model-agnostic Engineering Playbook to standardize AI-assisted development across projects, technologies and agents. Prevent low-quality AI output, inconsistent workflows and loss of project knowledge.',
    Objectives:
      'Standardize initialization, reusable standards, technology profiles, specification-driven development, automated QA, security governance, agent permissions, persistent memory, cross-session continuity, multi-agent collaboration, continuous improvement and model-independent workflows.',
    Principles:
      'Model and technology agnostic, session independent, modular, reusable, version controlled, evidence based, enforceable, human governed and incremental.',
    Architecture:
      'Engineering Playbook • Project Memory • Context Orchestrator • Agent Governance • Quality Harness\nProposed repository (subject to research): core, profiles, governance, workflows, memory, agents, templates, automation, lessons-learned.',
    Maturity:
      'Documented → Standardized → Automated → Enforced (initial target) → Persistent and Collaborative → Continuously Improved (long-term target)',
    Criteria:
      'Initialize a project from the Playbook\nSelect standards by technology stack\nEstablish project quality baselines\nConfigure automated testing and security checks\nGenerate project-specific agent instructions\nProtect critical quality policies\nPreserve requirements, decisions and progress\nResume in a new session without prior conversation\nShare consistent project state across agents\nProduce reproducible completion evidence\nRecord assumptions, blockers, deviations and unresolved risks\nSupport versioned updates without breaking existing projects\nValidate with practical software projects',
  },
  items: [],
  logs: [],
}

const items = initial.items

const files = (parent: string, names: string) =>
  names.split('|').forEach((name) =>
    items.push({
      kind: 'Deliverable',
      id: 'DEL-' + (items.length + 1),
      name,
      parent,
      status: standard[0],
    })
  )

// Research resources: R01–R12 (repositories) and D01–D05 (supplementary)
;`R01|GSA Agentic Coding Playbook|3|GSA-TTS/agentic-coding-playbook
R02|GSA Agentic Coding Patterns|2|GSA-TTS/agentic-coding-patterns
R03|Microsoft Engineering Playbook|2|microsoft/code-with-engineering-playbook
R04|Google Engineering Practices|2|google/eng-practices
R05|AGENTS.md|1|agentsmd/agents.md
R06|GitHub Spec Kit|3|github/spec-kit
R07|SDLC Harness|3|huanrasan/sdlc-harness
R08|OWASP Secure Agent Playbook|2|OWASP/secure-agent-playbook
R09|StrykerJS|2|stryker-mutator/stryker-js
D01|AgentsKit Playbook||https://playbook.agentskit.io/
D02|NIST Secure Software Development Framework||https://csrc.nist.gov/projects/ssdf
D03|OWASP Application Security Verification Standard||https://owasp.org/www-project-application-security-verification-standard/
R10|LangGraph|3|langchain-ai/langgraph
R11|Model Context Protocol|3|modelcontextprotocol/modelcontextprotocol
R12|Mem0|2|mem0ai/mem0
D04|Anthropic: Effective Harnesses for Long-running Agents||https://www.anthropic.com/research/effective-harnesses-for-long-running-agents
D05|Anthropic: Effective Context Engineering for AI Agents||https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents`
  .split('\n')
  .forEach((row, i) => {
    const [id, name, l, url] = row.split('|'),
      p = i < 5 ? 0 : i < 12 ? 1 : 2
    items.push({
      id,
      name,
      kind: 'Research',
      phase: String(p),
      Depth: l ? 'L' + l : '',
      Type: l ? 'Repository' : 'Supplementary',
      Source: l ? 'https://github.com/' + url : url,
      Objectives: goals[p],
      status: standard[0],
    })
  })

// Phase deliverables
;[
  'playbook-architecture-analysis.md|engineering-standards-analysis.md|project-initialization-analysis.md',
  'development-workflow-analysis.md|quality-governance-analysis.md|security-governance-analysis.md|anti-slop-patterns.md',
  'context-engineering-analysis.md|persistent-memory-analysis.md|session-lifecycle-analysis.md|context-orchestration-analysis.md',
].forEach((s, i) => files('Phase ' + (i + 1), s))

// Learning chapters: 01–09 Engineering Playbook, 10–16 Context and Memory, 17–20 AI Infrastructure
;`Software Quality Engineering;ISO/IEC 25010|Software quality attributes|Technical debt|Quality metrics|Engineering baselines;engineering-principles.md|quality-baseline.yml
Requirement Engineering;Requirements specification|Spec-Driven Development|Scope management|Acceptance criteria|Definition of Done;requirements-template.md|definition-of-done.md
Architecture Governance;Architecture principles|Separation of concerns|Architecture Decision Records|Dependency management|Architecture constraints;architecture-standard.md|dependency-policy.yml|adr-template.md
Coding Standards and Codebase Hygiene;Clean code|SOLID principles|Naming conventions|Code duplication|Complexity management|Technology-specific standards;coding-standard.md|profiles/
Testing and Verification;Testing pyramid|Test-Driven Development|Unit testing|Integration testing|End-to-end testing|Regression testing|Mutation testing;testing-standard.md|test-plan-template.md|verify.sh
Security and DevSecOps;Secure SDLC|OWASP|Static analysis|Dependency scanning|Secret scanning|CI/CD security|Quality gates;security-standard.md|security-policy.yml|automation/ci/
AI Harness Engineering;Agent instructions|Agent permissions|Deterministic guardrails|Independent verification|Protected quality policies|Human approval mechanisms;agent-rules.md|AGENTS.md|permissions.yml
Project Initialization;Project discovery|Technology profile selection|Baseline establishment|Environment configuration|Automated project scaffolding;GUIDEBOOK.md|initialization.md|init.sh
Continuous Improvement;Root cause analysis|Failure pattern identification|Regression prevention|Engineering metrics|Playbook version management;failure-patterns.md|regression-prevention.md|CHANGELOG.md
Context Engineering;Context window|Context selection|Context compaction|Context prioritization|Context budget management;context-standard.md
Persistent Memory and Structured State;External memory|JSON and YAML state|Schema validation|State consistency|Authoritative sources of truth;project-state.schema.json|memory-standard.md
Session Lifecycle and Checkpointing;Session initialization|Context restoration|Incremental checkpointing|Session handoff|Recovery after interruption;session-lifecycle.md|checkpoint-policy.yml|handoff-template.md
Knowledge Management and ADR;Project knowledge organization|Decision history|Knowledge versioning|Git history|Historical traceability;knowledge-management.md
RAG and Vector Databases;Embeddings|Semantic search|Keyword search|Hybrid retrieval|Metadata filtering|Retrieval evaluation;Knowledge Retrieval Prototype
MCP and External Memory Access;MCP architecture|Tools and resources|Project Memory API|Access control|External memory integration;Project Memory MCP Prototype
Context Orchestration;Context assembly|Task-specific retrieval|Context budget management|Information freshness|Context validation;Context Orchestrator Prototype
Multi-agent Collaboration;Agent roles|Responsibility boundaries|PM, Architect, Developer, Reviewer, and QA agents|Task delegation|Independent review;agent-roles.md|collaboration-workflow.md
Agent State Management;Shared project state|Concurrent state updates|State synchronization|Conflict resolution|Agent checkpoints;Shared Agent State Management Prototype
Automated Development Pipeline;Task execution|Automated verification|Approval gates|Failure recovery|Memory updates|Release governance;Automated Development Pipeline
Framework Integration and Validation;End-to-end framework integration|Cross-project compatibility|Cross-agent compatibility|Session recovery testing|Anti-slop effectiveness evaluation|Performance and maintenance cost;Personal AI Development Framework v1.0`
  .split('\n')
  .forEach((s, i) => {
    const [name, Topics, list] = s.split(';'),
      id = 'Chapter ' + String(i + 1).padStart(2, '0'),
      p = i < 9 ? 3 : i < 16 ? 4 : 5
    items.push({
      id,
      name,
      Topics: Topics.replaceAll('|', '\n'),
      kind: 'Learning',
      phase: String(p),
      Objectives: goals[p],
      status: standard[0],
    })
    files(id, list)
  })

export const nextStatuses = (x: Item) =>
  x.kind === 'Task'
    ? [
        x.status,
        ...[
          ['In Progress', 'Blocked'],
          ['Blocked', 'In Review'],
          ['In Progress'],
          ['In Progress', 'Verified'],
          ['In Progress', 'Completed'],
          ['In Progress'],
        ][standard.indexOf(x.status)],
      ]
    : statuses(x.kind)

export const mdSections: { pattern: RegExp; sections: string[] }[] = [
  { pattern: /-analysis\.md$|anti-slop-patterns/, sections: ['## Key Findings', '## Recommendations', '## Trade-offs'] },
  { pattern: /-standard\.md$/, sections: ['## Purpose', '## Standards', '## Enforcement'] },
  { pattern: /-template\.md$/, sections: ['## Purpose', '## Template', '## Usage'] },
  { pattern: /AGENTS\.md$|agent-rules\.md$/, sections: ['## Role', '## Permissions', '## Constraints'] },
  { pattern: /agent-roles\.md$/, sections: ['## Roles', '## Responsibilities', '## Boundaries'] },
  { pattern: /collaboration-workflow\.md$/, sections: ['## Roles', '## Workflow', '## Coordination'] },
  { pattern: /session-lifecycle\.md$/, sections: ['## Initialization', '## Checkpointing', '## Handoff'] },
  { pattern: /GUIDEBOOK\.md$|initialization\.md$/, sections: ['## Overview', '## Steps', '## Verification'] },
  { pattern: /adr-template\.md$/, sections: ['## Context', '## Decision', '## Consequences'] },
  { pattern: /knowledge-management\.md$/, sections: ['## Organization', '## Retrieval', '## Maintenance'] },
  { pattern: /definition-of-done\.md$/, sections: ['## Criteria', '## Verification'] },
  { pattern: /engineering-principles\.md$/, sections: ['## Principles', '## Rationale'] },
  { pattern: /failure-patterns\.md$|regression-prevention\.md$/, sections: ['## Patterns', '## Prevention'] },
  { pattern: /Prototype$|Pipeline$|Framework v|\.0$/, sections: ['## Objective', '## Implementation', '## Results'] },
]

const mdSkip = /\.(yml|yaml|json|sh)$|\/$/

export function validateMd(name: string, content: string): string[] {
  if (mdSkip.test(name)) return []
  if (!content.trim()) return []
  const warnings: string[] = []
  const contentLines = content.split('\n')
  const h2 = contentLines.filter(l => l.startsWith('## '))
  if (h2.length === 0) warnings.push('No sections found — add ## headings to structure the document')
  if (content.trim().length < 100) warnings.push('Content is too short')
  for (let i = 0; i < contentLines.length; i++) {
    if (contentLines[i].startsWith('## ')) {
      let hasContent = false
      for (let j = i + 1; j < contentLines.length && !contentLines[j].startsWith('## '); j++) {
        if (contentLines[j].trim()) { hasContent = true; break }
      }
      if (!hasContent) warnings.push(`Section "${contentLines[i].slice(3).trim()}" has no content`)
    }
  }
  const match = mdSections.find(({ pattern }) => pattern.test(name))
  if (match) {
    for (const section of match.sections) {
      if (!content.includes(section)) warnings.push(`Missing required section: ${section}`)
    }
  }
  return warnings
}

export function validate(data: State) {
  const { items, logs, project } = data
  const check = (x: Item) => Object.values(x).every((v) => typeof v === 'string')
  if (
    project.id !== 'Project' ||
    project.kind ||
    !check(project) ||
    !project.name?.trim() ||
    !project.version?.trim() ||
    !Array.isArray(logs) ||
    !logs.every(
      (l) =>
        typeof l.action === 'string' &&
        Date.parse(l.time) &&
        check(l.before) &&
        check(l.after)
    ) ||
    new Set(items.map((x) => x.id)).size !== items.length
  )
    throw Error('Invalid project or activity history')

  const find = (id: string) => items.find((y) => y.id === id)

  for (const x of initial.items) {
    const y = find(x.id)
    if (!y || y.kind !== x.kind || x.phase !== y.phase || x.Topics !== y.Topics || x.parent !== y.parent)
      throw Error('Missing or inconsistent roadmap entry ' + x.id)
  }

  for (const x of items) {
    if (!check(x) || !x.id || !x.name?.trim() || !kinds.includes(x.kind) || !statuses(x.kind).includes(x.status))
      throw Error('Invalid record or missing title')
    if (x.id === 'Project' || (['Research', 'Learning'].includes(x.kind) && !initial.items.some((y) => y.id === x.id)))
      throw Error('Invalid roadmap identity')
    if (x.kind === 'Research' && x.Depth && !['L1', 'L2', 'L3'].includes(x.Depth))
      throw Error('Invalid depth')
    if (x.kind === 'Research' && x.Adoption && !adoptions.includes(x.Adoption))
      throw Error('Invalid adoption value')
    if (x.Start && x.Completion && x.Start > x.Completion)
      throw Error('Check start and completion dates')
    if (
      links(x.Research).some((id) => find(id)?.kind !== 'Research') ||
      links(x.Tasks).some((id) => find(id)?.kind !== 'Task')
    )
      throw Error('Invalid linked record')
    if (x.kind === 'Task' && x.parent && !['Research', 'Learning'].includes(find(x.parent)?.kind || ''))
      throw Error('Invalid task assignment')
    if (x.parent && !find(x.parent) && !['Phase 1', 'Phase 2', 'Phase 3'].includes(x.parent))
      throw Error('Unknown parent')
    for (const k of ['Source', 'Chatroom', 'URL'])
      if (x[k] && !/^https?:\/\/[^\s]+$/i.test(x[k]))
        throw Error('Enter an HTTP or HTTPS URL')
    if (
      (done(x) || x.status === 'Verified' || x.status === 'Approved') &&
      (lines(x.Criteria).some((c) => !lines(x.checked).includes(c)) ||
        (['Learning', 'Task'].includes(x.kind) && !lines(x.Criteria).length))
    )
      throw Error(x.id + ' • Define and check all acceptance criteria first')
    if (done(x) && x.kind === 'Learning' && items.some((y) => y.kind === 'Deliverable' && y.parent === x.id && !approved(y)))
      throw Error('All chapter deliverables must be approved or verified')

    const walk = (a: Item, path: string[]) =>
      links(a.Dependencies).forEach((id) => {
        const y = find(id)
        if (!y || !['Task', 'Research', 'Learning'].includes(y.kind) || path.includes(id))
          throw Error('Unknown or circular dependency')
        if (done(a) && !done(y)) throw Error('Complete prerequisites first')
        walk(y, [...path, id])
      })
    walk(x, [x.id])
  }
}
