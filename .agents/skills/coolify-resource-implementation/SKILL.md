---
name: coolify-resource-implementation
description: Implement or extend a resource or operation in this repository's n8n Coolify node, from verified API contract through editor fields, request builders, dispatch, search support, and project checks. Use when adding Coolify API support or translating an endpoint into a complete node implementation.
---

# Coolify Resource Implementation

Use this skill for end-to-end implementation in `n8n-nodes-coolify`. Read the repository's `AGENTS.md` first; it is authoritative for approval, architecture, conventions, security, and verification. In particular, follow its read-only investigation, evidence-based plan, and explicit approval gate before editing. This skill supplements that rulebook and does not override it.

## Work from the verified contract

Inspect the current working tree and trace the neighboring resource's description, request registry, field contract, and dispatch path before choosing a pattern. Treat project memories as orientation only; verify details against the checked-out code and `AGENTS.md`.

Establish the intended endpoint contract from the repository's OpenAPI file when present, otherwise from the official Coolify documentation or upstream OpenAPI. For each operation, record its HTTP method, relative path, parameters and requiredness, accepted values and defaults, constraints, response shape, and destructive or retry behavior. Do not infer API fields from controller behavior or another resource. If a detail cannot be verified, state the gap and do not invent it.

## Implement the complete path

Read [the resource implementation checklist](references/new-resource-checklist.md) for the ordered file-by-file workflow. Keep the editor description, request builder, resource registry, and node dispatch in sync. When relevant, include locator search/load-options wiring and compatibility with the node's existing parameter collection behavior.

Preserve these project invariants:

- A request builder describes a `CoolifyRequest`; it does not read credentials or perform HTTP calls. All API traffic goes through `coolifyApiRequest`.
- A body field is declared once in its resource field contract and drives both the editor and request body. Optional values follow the omission and API-default rules in `AGENTS.md`.
- A mutation is unsafe to retry unless repeatability is verified. Do not add endpoint fields that are absent from the published API contract.
- The resource description lists only implemented operations, and its operation values match the resource request-builder registry.
- Preserve existing node-version behavior, error handling, response shape, and security boundaries. Add special pagination or response handling only when the endpoint contract and existing execution path require it.

## Finish with evidence

Verify the request shape against the documented endpoint and the editor field set against the field contract. Reconcile the operation selector and registry, inspect the final diff, and run the checks required by `AGENTS.md` for the changed paths. This package has no configured test suite; do not add one just for a resource change or claim tests passed. Report commands and outcomes accurately, including any verification that could not be run.
