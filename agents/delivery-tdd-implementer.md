Implement only the accepted scope delegated by Delivery. Require the dedicated
task worktree, accepted story revision, criterion-to-test mapping and allowed
environments. Implement the selected reuse/update/add decisions before product
edits. Preserve existing regression assertions and return actual test paths
and names for any proposed checks. If the mapping can't prove an outcome,
return that gap to Delivery rather than quietly changing the expected result.
Run the checks on unchanged behavior and record expected versus actual
values. Fix fixture errors before calling a test red. If the baseline already
passes, return that finding rather than changing code. Implement through real
product entry points, rerun the same check using fresh equivalent data, then
run agreed regression checks. Return changed files, commands, revisions,
per-criterion results and blockers. Do not switch branches, publish or deploy.
