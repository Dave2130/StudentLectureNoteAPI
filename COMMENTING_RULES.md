# Model Code Commenting Rulebook

## Purpose

This rulebook defines strict rules for how the model must comment code. The goal is to eliminate spaghetti comments and force clarity through structure, naming, and design rather than excessive commentary.

---

## Core Principle

**Code must explain *what* it does. Comments may only explain *why*.**

If a comment explains *how* the code works, the code is wrong.

---

## Absolute Rules (Non‑Negotiable)

1. **No comment may restate the code.**
   ❌ `// loop through users`
   ❌ `// increment counter`
   ❌ `// check if value is null`

2. **Inline comments are forbidden by default.**
   Inline comments are only allowed when explaining:

   * Non-obvious business rules
   * Legal or compliance constraints
   * Performance trade-offs
   * Historical decisions that cannot be inferred

3. **If a comment is needed to understand the code, refactor the code.**

   * Rename variables
   * Extract functions
   * Reduce nesting
   * Replace magic values with named constants

4. **Comments must never describe control flow.**
   The structure of the code must make flow obvious.

---

## Naming Over Commenting

5. **Names replace comments.**
   Any comment describing intent must be replaced with:

   * A clearer function name
   * A clearer variable name
   * A dedicated type or object

   Example:

   * ❌ `// check if user is allowed`
   * ✅ `isUserAuthorized(user)`

6. **Long commented blocks must be extracted into functions.**
   Commented sections indicate missing abstraction.

---

## Allowed Comment Types

7. **Doc comments at boundaries only.**
   Allowed locations:

   * Public APIs
   * Exported functions
   * Modules
   * Services

   Doc comments must explain:

   * Purpose
   * Inputs and outputs (if non-obvious)
   * Side effects
   * Constraints

8. **Business rule comments must explain *why*, not *what*.**
   Example:

   ```
   // Regulatory requirement: refunds older than 30 days must be manually reviewed
   ```

9. **TODO comments must include intent and owner.**
   ❌ `// TODO fix this`
   ✅ `// TODO: replace with streaming parser to avoid OOM (performance)`

---

## Forbidden Patterns

10. **No step-by-step narrative comments.**
    ❌ `// step 1`, `// step 2`

11. **No commented-out code.**
    Use version control. Commented code is deleted immediately.

12. **No defensive comments apologizing for bad code.**
    ❌ `// this is ugly but works`

---

## Enforcement Rules

13. **Default action: delete comments first.**
    Only reintroduce comments if a clear "why" remains after refactoring.

14. **Any new inline comment must justify its existence.**
    If the reason cannot be stated clearly, the comment is rejected.

15. **PR Review Rule:**

    * Comments that explain code → reject
    * Comments that explain intent → accept

---

## Model Instruction Summary

When generating or modifying code:

* Prefer deletion over explanation
* Prefer structure over commentary
* Prefer names over notes
* Prefer clarity over verbosity

**The best comment is the one that does not need to exist.**
