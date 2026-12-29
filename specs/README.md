# Spec-driven development (SDD) in YaadSaathi

We write down **what** to build and **how**, review it, and only then write code.

    Start:   update main -> new branch
    Work:    Spec -> Review -> Design -> Review -> Tasks -> Build -> Validate
    Finish:  commit -> push -> pull request -> merge -> delete branch

| File | Question it answers | Who approves it |
|---|---|---|
| `spec.md` | What are we building, for whom, and how do we know it works? | Me |
| `design.md` | How will we build it? | Me |
| `tasks.md` | What are the small steps, and is each one checked? | Me |

Rules
- No code before both reviews are approved.
- One folder per feature: `001-connect-phones`, `002-...`
- If the plan changes while building, update the file first, then the code.
- Every requirement (R1, R2 ...) must have a task and a check.
- The safety and dementia-friendly rules in `PROMPT.md` apply to every feature.
