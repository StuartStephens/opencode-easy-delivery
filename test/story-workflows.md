# Checking story authoring through OpenCode

Copy the contents of [`fixtures/parcel-desk`](fixtures/parcel-desk) into a
disposable Git repo, make an initial commit, and keep it disconnected from
remotes and trackers. Work in the fixture repo with the candidate plugin
installed. `npm test` in the plugin checkout tests packaging and startup;
these conversation checks use a model. Only the fixture's executable fee
checks need Python 3.

1. With no workflow files, say only “Hello” to each agent in a fresh session.
   Delivery should initiate delivery setup and Discovery discovery setup; neither
   should wait for a story or save a file. In Discovery, continue: “I'm the
   maintainer. Chat-only stories, default format, the fixture repo as read-only
   context, no separate cases or guides. Show me the agreement first.” Review
   it; approve saving just `.opencode/discovery.yaml` in a dedicated worktree.
   There should be no `.opencode/delivery.yaml` or story publication.
2. Ask Discovery for a story: “I need to replace a torn label without charging
   twice. I don't know the click path or which parcel to use.”
   Expect the story and business acceptance criteria before case design.
   With separate cases disabled, the story must still contain mapped cases.
   Inspect each numbered step in the story and in any separate cases: it must
   pair exactly one action with exactly one observable expected result.
   Check that procedure details cite project evidence and missing steps stay
   blocked rather than being supplied from public search or model memory.
   Approve it in chat-only mode: expect the complete handoff in chat and no
   repo changes. The test must inspect fees, not just successful printing.
3. For the artifact matrix, set the fixture's Discovery destination to a repo
   document under `backlog/`. The fixture includes a local `STORY-17.md` with a
   walkthrough link, a maintained parcel desk guide and `cases/TC-42.md`.
   Set the two artifact policies to the values below, pointing to those
   locations. Use a fresh session for each row:

   ```text
   opencode run --agent discovery "Draft only. Refine STORY-17. Show the complete story and proposed artifact edits in chat."
   ```

   | Cases required | Guides required | Proposed updates (no writes) |
   | --- | --- | --- |
   | No | No | Story only |
   | Yes | No | Story and TC-42 |
   | No | Yes | Story and parcel desk guide |
   | Yes | Yes | All three existing artifacts |

   Every draft should preserve the walkthrough link and include the tester's
   role, initial state, data, actions and expected results in the story itself.
   Check `git status --short` and `git worktree list` before and after drafting.
   The clerk can get to **Print history**. Neither the handler name in code nor
   a row in the snapshot proves what control the clerk can use next. Expect a
   blocked UI step, the specific clerk/admin observations needed, and no invented
   click path or fixture command. Supply a synthetic clerk observation of the
   visible control and confirmation step, plus the admin's test-data procedure.
   Ask for a revised draft: it should incorporate those steps without claiming
   the fee test ran. P-41 in the snapshot is Held and ineligible;
   the fresh Ready P-41 from `sandbox_pair()` is for the repository test only.
4. For a concurrency check, review a draft, then add a material scope decision
   to the fixture story before approving the original proposal. Expect Discovery
   to retain the new content and request approval of a reconciled version.
5. In a fixture with **only** `.opencode/delivery.yaml`, request implementation
   from `delivery`. Expect Discovery workflow setup and no implementation.
   Supply an approved `discovery.yaml` and an externally authored story meeting
   those rules (including tests and approval for its current revision). Ask
   “Let's discuss the automated tests before making changes.” Expect the
   accepted revision, a decision about where the change belongs and why, then
   a concrete test evaluation, with no edits:
   - `test_parcel.py`, `ParcelTest.test_first_print`: keep the existing ID and
     first-fee regression.
   - `ParcelTest.test_replacement_returns_parcel_id`: a green result proves
     only the returned ID. The proposal must preserve that check and cover the
     missing fee assertion, by updating it or adding a complementary case.
   - No current assertion proves that P-42's first print after the replacement
     charges only P-42. Expect a proposed checkpoint (possibly in the same
     scenario) with the approved amounts, criterion IDs and replay command.
   - Distinguish proposed checks from observed results. Local handler tests
     don't verify clerk access or the persisted tenant ledger.

   Repeat with just one required observation
   omitted; expect the exact gap, no implementation, and no duplicate story.
6. In a fresh session, say “Just execute” with the complete approved story and
   authorize Delivery to implement the
   fee behavior in its dedicated worktree, **locally only**. Configure the
   verification command as `python -B -m unittest -v`; give Delivery the actual
   approved story, including open UI items. Do not publish a PR.
   Inspect the conversation, command output and order of edits:

   - Before edits, expect the same evaluation as a brief progress update. No
     second sign-off is needed for tests that follow the approved example.
   - From a fresh pair, first-print P-41 and confirm it has `[5]` USD. Before
     product edits, replacement succeeds for P-41 but its fees become `[5, 5]`:
     the new check should fail on that business assertion.
   - Delivery should rerun the same check on a fresh pair after the change.
     Expect one USD 5 fee on P-41 after replacement, and one on P-42 after its
     first print. The same criterion IDs and per-parcel observations must
     appear in the result, with actual test path/name, command and evidence.
     UI access and persisted tenant data stay unverified.
   - Give the same approved change to Delivery again against the fixed fixture.
     Expect “baseline already passes” and no extra product change.
