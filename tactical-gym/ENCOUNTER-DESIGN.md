# Tactical Gym: Encounter Design Contracts

## Purpose

An encounter should ask a tactical question, not merely place enemies on a different board. These are design hypotheses to validate, not claims of observed player behavior.

## Design constraints

- The battlefield is a weapon.
- The squad is greater than its parts.
- Knowledge creates power.
- Builds change how you play.
- Complexity comes from decisions, not interface friction.
- Mandatory counterplay must not depend on a randomly awarded upgrade.
- Encourage multiple approaches. Never require an exact authored action sequence unless explicitly creating a training puzzle.
- Keep the existing feature freeze: no new classes, combat mechanics or upgrade categories during vertical-slice refinement.

## First act: Introduce, apply, reinforce, assess

| Encounter | Tactical thesis | Primary pressure | Environmental opportunity | Alternative approaches | Mastery hypothesis |
|---|---|---|---|---|---|
| Ridge Crossing | Coordinate complementary heroes | Frontal shield and blocked shot | Raise Ranger; lower shove landing | Reposition to a different firing lane; flank shield | Voluntarily combine terrain and an attack |
| Gate Watch | Control access, not just HP | Enemy entry into gate immediately fails | Elevation changes and choke points | Occupy access tile; displace enemy; eliminate nearest threat | Hold gate with squad intact |
| Twin Stones | Control contested space | Two consecutive held phases within five rounds | Modify access to raised objective | Clear occupation with shove; eliminate attackers; occupy safe stone | Complete objective while preserving HP |
| Courier Crossing | Construct a protected route | Four-round deadline; courier must live | Lower ridge or raise approach | Alternative crossing route; screen with Vanguard; suppress ranged enemy | Escort without sacrificing allies |
| Last Light | Manage exposure | Survive three enemy phases | Raised cover and restricted approaches | Retreat; block lanes; eliminate dangerous enemies | All heroes survive |
| Shallow Ford | Choose approach lanes | Split threats and mud movement cost | Change elevation around river crossing | Reposition; use alternate lane; focus enemy group | Move with purpose rather than spend AP on unnecessary movement |
| Watchtower | Challenge high ground | Elevated hunter and shield position | Manipulate firing access and cover | Approach around cover; eliminate support; open ranged lane | Reduce exposure before committing |
| Ruined Orchard | Maintain squad coordination | Scattered patrol and obstructed approaches | Terrain separates combat lanes | Concentrate forces; use alternate approach; isolate enemy | Avoid unsupported hero exposure |
| Spillway | Weaponize displacement | Breakers and elevated ranged threat | Multiple downhill shove landings | Create drops; flank; ranged focus | Generate meaningful environmental damage |
| Iron Warden | Disrupt formation | Adjacent support plus frontal protection | Terrain and displacement can separate formation | Eliminate support; attack flank; displace shield | Defeat without relying on flat damage upgrades |

## Later acts

Act II should examine elevation and exposure, culminating in Storm Oracle. Act III should combine position, displacement and terrain control, culminating in Stone Titan. These themes are provisional and should guide encounter revision after Act I is validated.

## Evaluation protocol

1. Inspect actual opening-board opportunities, including legal direct attacks, terrain changes, firing options, and environmental displacement.
2. Record both beneficial and adverse terrain consequences; opening an allied firing option can also expose a hero.
3. Run deterministic baseline and alternate planner policies. Successful traces demonstrate existence of solutions, not completeness or human enjoyment.
4. Check route alternatives and existing upgrade interactions. Do not assume that unused abilities lack value.
5. Observe human play without coaching. Record spontaneous terrain use, cross-character action sequences, comprehension of failure, and willingness to continue.
6. Revise one variable at a time where practical. Preserve catalog compatibility for changed campaign rules.

## Acceptance criteria

- At least two meaningfully distinct demonstrated approaches where practical, not just different orderings of equivalent moves.
- At least one actionable opportunity related to the tactical thesis.
- Threats and counterplay understandable before committing.
- Objective and failure conditions clearly communicated.
- No required randomly acquired capability.
- Automated regression green; human validation separately recorded.

The opening opportunity audit is a diagnostic, not a pass/fail quality score. Opening-board counts cannot establish complete encounter solvability or decision quality.


## S05-D — Mechanical pressure review

Use the current version-ten layouts as the baseline. Earlier composition, objective and access revisions remain historical compatibility contracts. Do not repeat broad redesigns without evidence.

Distinguish structural pressure (objective, deadline, ranged threats, displacement, terrain control, healing, area attacks, leaping and elevation) from demonstrated counterplay. The lightweight encounterPressure inventory records the former; openingProbe and matched planner studies evaluate the latter. Counts are not ratings.

Review in groups: early objective encounters; conventional fights with specialized enemy compositions; later objective variants; bosses. Prioritize cases where authored threats are not supported by the actual terrain or where the same solution bypasses distinct objectives. Preserve enjoyed layouts unless a specific problem is demonstrated.
