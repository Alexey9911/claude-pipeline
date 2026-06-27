// Multi-agent judge-panel for a wide-open DESIGN decision (world, lore, content,
// art-direction). Fan out N proposals through different lenses, score each with an
// independent judge panel, then synthesize a single spec from the winner + the best
// ideas of the rest. This is how World of ClaudeCraft designed its zones/quests/items.
//
// Run with the Claude Code Workflow tool. Pass:
//   args: { brief: "<the design brief>", n?: 4, lenses?: ["...","..."] }
export const meta = {
  name: 'design-judge-panel',
  description: 'Fan out N design proposals for a wide-open decision, judge them, synthesize the winner into a buildable spec',
  phases: [
    { title: 'Propose', detail: 'N independent proposals through different lenses' },
    { title: 'Judge', detail: 'each proposal scored by 3 independent judges' },
    { title: 'Synthesize', detail: 'one final spec from the winner + best runner-up ideas' },
  ],
}

const brief = (args && args.brief) || 'Design the core world and starter content for the game.'
const LENSES = (args && args.lenses) || [
  'player-fun and retention first',
  'production-cheap and low-risk first',
  'narrative and world-coherence first',
  'systems-depth and replayability first',
]
const N = Math.min((args && args.n) || 4, LENSES.length)

const PROPOSAL_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    lens: { type: 'string' },
    summary: { type: 'string' },
    proposal: { type: 'string', description: 'the full design: concrete names, numbers, structure - buildable, not generic' },
    risks: { type: 'array', items: { type: 'string' } },
  },
  required: ['lens', 'summary', 'proposal'],
}
const VERDICT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    total: { type: 'number', description: '0-10 overall' },
    strongestIdea: { type: 'string' },
    weakness: { type: 'string' },
  },
  required: ['total', 'strongestIdea'],
}

phase('Propose')
const proposals = (await parallel(LENSES.slice(0, N).map((lens) => () =>
  agent(
    `You are a senior game designer. Brief:\n${brief}\n\nProduce ONE concrete, buildable design through the lens of "${lens}". Be specific (names, numbers, structure), never generic filler. Return the structured object.`,
    { label: `propose:${lens.slice(0, 18)}`, phase: 'Propose', schema: PROPOSAL_SCHEMA },
  ),
))).filter(Boolean)

phase('Judge')
const judged = await parallel(proposals.map((p) => () =>
  parallel(['fun/retention', 'production cost and risk', 'coherence/clarity'].map((priority) => () =>
    agent(
      `Score this game-design proposal 0-10, prioritizing ${priority}. Brief:\n${brief}\n\nProposal:\n${JSON.stringify(p)}\n\nReturn the verdict: a total, the single strongest idea, and the main weakness.`,
      { label: `judge:${p.lens.slice(0, 10)}:${priority.slice(0, 10)}`, phase: 'Judge', schema: VERDICT_SCHEMA },
    ),
  )).then((vs) => ({ proposal: p, verdicts: vs.filter(Boolean) })),
))

phase('Synthesize')
const ranked = judged
  .map((j) => ({
    proposal: j.proposal,
    verdicts: j.verdicts,
    score: j.verdicts.reduce((s, v) => s + (v.total || 0), 0) / Math.max(1, j.verdicts.length),
  }))
  .sort((a, b) => b.score - a.score)

const spec = await agent(
  `You are the design lead. Scored proposals for this brief:\n${brief}\n\nRanked (best first):\n${JSON.stringify(
    ranked.map((r) => ({ lens: r.proposal.lens, score: r.score, summary: r.proposal.summary, strongestIdeas: r.verdicts.map((v) => v.strongestIdea) })),
  )}\n\nFull winner:\n${JSON.stringify(ranked[0] && ranked[0].proposal)}\n\nWrite the FINAL design spec in Markdown: build from the winner, graft the strongest ideas from the runners-up, resolve contradictions, and end with concrete buildable details + an acceptance checklist. No preamble, no emojis, no em dashes. Output ONLY the markdown.`,
  { label: 'synthesize-spec', phase: 'Synthesize' },
)

return { spec, ranking: ranked.map((r) => ({ lens: r.proposal.lens, score: r.score })) }
