# Tectonic Tactics: First-act playtest protocol

## Purpose

Determine whether the player voluntarily discovers the systemic relationships that make the game interesting. Automated success establishes mechanical feasibility, not comprehension or enjoyment. This is a formative test, not a statistical balance study.

## Session setup

Recruit 5–8 participants with a mixture of tactical-game familiarity. Ask each to start a fresh Catalog 14 expedition. Record chosen starting specialization, seed, device, input method and prior experience. Use ordinary game controls and available help; do not provide a prescribed solution. Do not require AR. Keep practice, accessibility and browser testing separate from the design assessment.

Ask the participant to play through Act I or stop when they would naturally stop. Observe silently. Intervene only for a technical blocker or at the participant's request; record interventions. Do not teach the desired strategy during the session.

## Observable behavior

| Question | Observation | Interpretation limits |
|---|---|---|
| Do players understand the three roles? | First deliberate use of each hero; switching between heroes within a phase | Switching alone does not prove role comprehension |
| Is terrain a weapon? | Voluntary Raise/Lower, resulting attack access, elevation damage or displacement | Raw terrain-action count is not meaningful without context |
| Does squad coordination emerge? | Terrain action followed by another hero's attack; actual benefit relative to a relevant counterfactual when reconstructable | Sequential actions are not necessarily a causal combination |
| Are threats understood? | Threat preview and inspection before action, explanation of expected enemy response | Inspection alone does not establish understanding |
| Are rewards meaningful? | Offer set, selected reward, stated reason, later use of capability | An acquired upgrade may never have an applicable opportunity |
| Is failure understandable? | Objective failure or defeat, participant's explanation and desired retry | Planner timeout is not human failure |
| Is the game compelling? | Voluntary continuation, perceived strongest moment, friction, desire to try another build | Completion is not enjoyment |

## Encounter observations

Use ENCOUNTER-DESIGN.md as the encounter contract. Ridge Crossing: watch for complementary hero actions. Gate Watch: watch for access control rather than pure damage. Twin Stones: watch for intentional contested-space control. Courier Crossing: watch for route construction or screening. Last Light: watch for exposure management. Shallow Ford: watch for purposeful approach selection. Watchtower: watch for responses to elevation. Ruined Orchard: watch for squad cohesion. Spillway: watch for meaningful displacement. Iron Warden: watch for formation disruption or another deliberate counterplay approach.

No encounter requires the participant to perform the hypothesized mastery behavior. Record viable alternative approaches.

## Debrief

- What were you trying to accomplish with each hero?
- Describe a moment when the battlefield changed your decision.
- What did you expect the enemy to do before your most difficult turn?
- Why did you choose your last reward?
- Which upgrade would you like to try next?
- Where did you feel confused, frustrated, clever or surprised?
- Would you continue to Act II without being asked? Why?

Ask open questions before explaining any mechanic. Capture exact participant wording when consent permits.

## Local instrumentation contract

Future instrumentation should record committed actions, selected hero, round, encounter, pre/post state summaries, relevant combat events, reward offers and choices, route choices, outcome and explicit undo/restart. Preview and inspection are separate observations, not actions. Record attempted invalid actions separately. Keep capture bounded, opt-in, local to the browser, exportable and clearable; no external analytics or personal identifiers. Do not include instrumentation in combat rules, reward RNG or save validity. Do not silently treat undo as a committed action in a final trace. Explain data retention to testers.

## Exit criteria

Before approving the first-act vertical slice, review the recorded observations against the encounter contracts. Identify repeated comprehension blockers, meaningful combinations, reward reasoning and voluntary continuation. Prioritize recurring blockers and high-impact issues; distinguish observed behavior from inferred motives. Record alternative solutions rather than rewarding a single scripted answer. Run automated regression after fixes and repeat targeted human testing as appropriate.

No participant results have been collected yet.
