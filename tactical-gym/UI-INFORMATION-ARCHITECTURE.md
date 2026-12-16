# Tectonic Tactics — UI information architecture

## UI-A: decision-first presentation
The default interface supports rapid decisions by an experienced player. Contextual inspection supports learning, comparison and planning. Do not reduce mechanical information availability to achieve visual simplicity.

## Information contracts
- Always visible: identity, availability, commitment, immediate costs and gains/losses, material risk, required prerequisites and relevant objective progress.
- Contextual: detailed rules, numerical breakdowns, conditional effects, counterplay, history and explanations. Never hide a material drawback solely in inspection.
- Reference: exhaustive catalogs, historical records, tutorials and build analysis.
- Feedback: confirm what changed after commitment; do not repeat instructions permanently.

## Source audit and intended changes
| Surface | Current implementation | Default layer | Inspection layer |
|---|---|---|---|
| Routes | expeditionMenu, progressionCard, inspectRoute; miniature, portraits, facts, keywords, reward and condition prose | miniature, name, objective, composition, salient condition and reward, commitment | full terrain, enemy HP/AP and behavior, history, condition rules, reward detail |
| Rewards | renderRewards; art, rarity/type, owner, effect, requirements, changes, sets, claim | art, identity, owner, primary effect, material drawback/requirement, set progress, claim | full authored effects, before/after changes, missing set members and interactions |
| Camp | renderCamp; illustrated locations, activity cards, health/salvage/Stone flow, effects, deltas, set text | location, activity, exact transaction, health, resource cost, purchase/activity consumption, material drawback | full effects, dependencies, detailed build deltas and set explanations |
| Combat | render, showAbilityHUD, showTargetFeedback, enemy intelligence, tactical brief | selected hero, HP/AP, objective progress, available actions, targeting and immediate consequences | full action rules, enemy counterplay, terrain, forecasts and detailed objective rules |
| Loadout and lab | expeditionLoadout, buildLab, heroTabs | hero, equipped Stones, capacity, active sets; lab controls as appropriate | full effects, prerequisites, comparative stats and interactions |
| Journal and training | journal, stoneCompendium, setJournal, masteryMenu, buildHistoryMenu, trainingMenu | navigation, completion, identity, search/filter | reference detail and tutorial content; preserve depth |
| Title, settings, music | refreshTitleChoices, settings, musicLibrary, newExpeditionMenu | clear actions, values, lock states and campaign length | optional explanations, unlock criteria and settings consequences |

## Shared inspection contract (UI-B)
Use a single reusable rich contextual inspector with a clear anchor. Pointer hover and keyboard focus expose the same detail; touch uses a 450 ms long press on the decision element, with movement cancellation and suppression of the release click. Keep inspection open after release; dismiss outside. Separate inspection controls are exceptions for complex reference views, not the default. Escape/outside dismissal and focus restoration; no nested interactive buttons. Inspection must not mutate gameplay, save state, selection or purchase. Keep content within viewport, allow scrolling for long detail, and avoid covering the relevant decision when feasible. Close stale inspectors on rerender, dialog transition and commitment. Do not rely on native title attributes for essential information. Concealed encounters must not leak hidden data in inspection, DOM attributes or accessible text. Keep accessible labels, keyboard navigation and touch targets.

## Acceptance
Use existing presentation data as authority; do not duplicate mechanical rules in UI. Preserve save and combat behavior. Test actual decision surfaces on desktop, portrait and landscape; verify keyboard/touch parity, no overflow, no accidental commitment, unchanged state after inspection, and concealment. Compare visual screenshots manually before claiming visual acceptance. First implementation target routes, then rewards and camps; combat and remaining screens follow. UI-A is a source-level inventory, not a pixel-level visual audit.
