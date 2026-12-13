# Evidence and Reporting

How to label claims and write findings so another engineer can act on them without
re-doing the audit.

## Evidence labels

Use exactly one per claim.

| Label          | Meaning                                                               | Requirement                                                                  |
| -------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| **VERIFIED**   | Read directly in the working tree or the fetched authoritative source | Cite path + symbol (and line where useful), or the source + version tag/date |
| **INFERRED**   | Deduced from VERIFIED facts                                           | State the deduction explicitly                                               |
| **UNRESOLVED** | Sources conflict or the claim could not be confirmed                  | Report both sides; never pick silently                                       |
| **UNVERIFIED** | Assumed or not checked                                                | Say so; do not soften it to “probably fine”                                  |

A memory is not evidence. The code and the pinned upstream Coolify contract are.

## Severity rubric

| Severity    | Use when                                                                                        |
| ----------- | ----------------------------------------------------------------------------------------------- |
| **blocker** | The operation cannot work at all for the documented use case, or leaks a secret.                |
| **high**    | A documented, common path produces a wrong request/response; data loss or security exposure.    |
| **medium**  | Edge case, missing validation, misleading UI, or maintainability risk with a realistic failure. |
| **low**     | Cosmetic, naming, docs, or a latent risk unlikely to fire.                                      |
| **info**    | Observation or question; no action required.                                                    |

Severity is about impact, not confidence. A confident cosmetic issue is still low; an
unproven security suspicion can still be high if the impact would be severe.

## Categories

| Category                 | Meaning                                                                                                                          |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| **confirmed defect**     | A source proves the code wrong.                                                                                                  |
| **potential defect**     | Suspicious but unproven; needs a runtime check or a doc that is missing.                                                         |
| **unverified behaviour** | Not checked; explicitly out of scope for this audit.                                                                             |
| **accepted limitation**  | A deliberate, documented choice (for example, a resource excluded from collection grouping because all its fields are required). |

## Finding template

```text
Severity:      blocker | high | medium | low | info
Category:      confirmed defect | potential defect | unverified behaviour | accepted limitation
Resource/op:   <resource>:<operation>  (or "cross-cutting")
Location:      <exact path> — <symbol>  (line where useful)
Evidence:      <what you read/fetched; the source and its version tag>
Expected:      <the authoritative contract, with the source>
Observed:      <what the code does>
Impact:        <runtime effect on a workflow>
Correction:    <minimal recommended change>  (do NOT apply in a read-only audit)
Verification:  VERIFIED | INFERRED | UNRESOLVED | UNVERIFIED
```

## Worked example

```text
Severity:      high
Category:      potential defect
Resource/op:   cross-cutting (documentation)
Location:      .serena/memories/coolify-resource-verification-playbook.md — §1 baseline
Evidence:      Read the memory (describes five resources, 71 operations) and the working
               tree at master de20782. Coolify.node.ts spreads seven field arrays;
               descriptions/index.ts exports seven <resource>Fields arrays; the seven
               registries hold 42+1+5+6+17+5+6 = 82 keys, matching the 82 action:
               entries across the description files.
Expected:      Audit guidance whose baseline matches the tree under audit.
Observed:      The memory omits the deployment and destination resources entirely, so an
               auditor trusting it would never verify 11 operations.
Impact:        Verification coverage silently excludes two resources; drift in them is
               never caught. The code itself is unaffected.
Correction:    Update the memory's baseline (or delete the counts and point at the
               reconciliation procedure in the verification skill).
Verification:  VERIFIED (code) — the memory is stale, the tree is authoritative
```

Note how the example separates what is proven (the counts disagree) from the judgement
(the memory, not the code, is wrong).

## Rules

1. Cite the file and symbol for every code claim; cite the source + version tag for
   every API claim.
2. State explicitly what you did **not** verify — including whole tiers (e.g. “no live
   instance was contacted; Tier 3 not run, no authorization was given”).
3. Never assert “no issues” without naming what you inspected and what you ran.
4. A check you did not run is **not run** with the reason — never “passed”. In
   particular: there is no `test` script and no `typecheck` script in this package;
   claiming “tests pass” or “typecheck pass” is always false. Report the gates that
   exist (`pnpm run lint`, `pnpm run build`, scoped Prettier) with their real output.
5. Distinguish a confirmed defect from a potential defect, unverified behaviour and an
   accepted limitation.
6. Do not propose a rewrite when a minimal correction is enough.
7. Do not apply the correction. A verification-only audit is read-only.
8. Keep one finding per block; do not bundle unrelated issues.
9. Prefer exact line numbers from tool output; do not guess.
10. If you cannot pin the upstream version, say the claim is UNVERIFIED.

## Anti-patterns

- “Looks correct” without naming the contract source.
- “Tests pass” when only lint/build ran — or when the script does not exist.
- Treating a memory as proof (the five-resource memory is the standing counter-example).
- Reporting a speculative bug as confirmed.
- Reporting a style preference as a defect.
- Editing the code while claiming to audit it.
- Omitting the impact (“what breaks in a workflow”).
- Hiding an UNRESOLVED spec/controller conflict by choosing the more convenient side.
- Reporting a repository-wide Prettier failure on untouched files as a defect of the
  change under audit (scope checks to touched files; report pre-existing failures as
  observations).

## Related references

- Layers and checklist: [`verification-matrix.md`](verification-matrix.md)
- Defect classes: [`defect-patterns.md`](defect-patterns.md)
- Connector usage: [`mcp-methodology.md`](mcp-methodology.md)
