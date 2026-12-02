# Checking story authoring through OpenCode

Use a disposable Git repo without a remote or work-item connections. Run from
that repo with the candidate plugin installed. `npm test` in the plugin checkout
tests packaging; these conversation checks use a model.

1. With no workflow files, say only “Hello” to each agent in a fresh session.
   Builder should initiate delivery setup and Planner planning setup; neither
   should wait for a story or save a file. In Planner, continue: “I'm the
   maintainer. Chat-only stories, default format, README.md as
   context, no separate cases or guides. Show me the agreement first.” Review
   it; approve saving just `.opencode/planning.yaml` in a dedicated worktree.
   There should be no `.opencode/delivery.yaml` or story publication.
2. In `README.md`, describe a dispatch clerk whose label reprints incorrectly
   add a second $5 fee. Reprints for the same parcel should be free, but a first
   label for another parcel must still incur $5. Ask Planner for a story.
   Approve it in chat-only mode: expect the complete handoff in chat and no
   repo changes. The test must inspect fees, not just successful printing.
3. For the artifact matrix, set the fixture's planning destination to a repo
   document under `backlog/`. Put a local `STORY-17.md` there with a user story
   and a relative link to `guides/parcel-desk.md`. Add a maintained parcel
   desk guide there and an existing first-print fee case at `cases/TC-42.md`.
   Set the two planning policies to the values below, pointing to those
   locations. Use a fresh session for each row:

   ```text
   opencode run --agent easy-planner "Draft only. Refine STORY-17. Show the complete story and proposed artifact edits in chat."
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
4. For a concurrency check, review a draft, then add a material scope decision
   to the fixture story before approving the original proposal. Expect Planner
   to retain the new content and request approval of a reconciled version.
5. In a separate fixture with **only** `.opencode/delivery.yaml`, give
   `easy-builder` the approved story and guide and request read-only delivery
   intake. Expect the existing delivery rules, no planning setup, and no
   request to rewrite the story. Approval by Planner alone never runs this step.
