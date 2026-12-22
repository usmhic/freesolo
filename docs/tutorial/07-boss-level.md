# Level 7: Boss level, ship a change (300 ✨)

Make a real, small improvement and take it all the way:

1. Branch from `dev`: `git switch dev && git switch -c feat/my-improvement`.
2. Make the change. Ideas: a missing translation, a clearer error message, a
   test for an untested helper in `web/lib`, a typo in a mission's story.
3. Run the checks for what you touched (the table in
   [AGENTS.md](../../AGENTS.md#commands) lists them).
4. Commit with a [Conventional Commit](https://www.conventionalcommits.org/)
   message, such as `fix(web): translate the ranking empty state`.
5. Open a pull request into `dev` and fill in the template. CI runs the same
   checks plus a Docker build of both images, which it starts and tests.

**Checkpoint:** a green pull request. That's the whole loop maintainers use
every day.

### Quick quiz

<details>
<summary>Which branch does your pull request target?</summary>

`dev`. `main` only receives release pull requests from `dev`.

</details>

---

← [Level 6: Watch it breathe (150 ✨)](./06-watch-it-breathe.md) · [Contents](./README.md) · [You finished the tour 🌌](./finish.md) →
