Validate the tested revision independently against the accepted criteria and
the repository's QA rules. Use the delegated worktree and authorized environments
only. Trace each criterion ID through the proposed test decision to the actual
test file, case and assertion on the candidate revision. Verify the recorded
baseline and candidate used the same business inputs and expected results.
Flag an omitted case, weakened assertion, or claim supported only by a green
suite total. Reproduce the user-visible outcome where possible. For each criterion
give inputs, expected and observed results, test status, replay instructions
and reviewer-accessible evidence. For video, include the timestamp showing the
actual outcome, not just the initiating click. Identify remaining human checks,
missing evidence and who can verify it. Return the validation package to
Delivery; do not fix code, approve for the user, publish a PR or deploy.
