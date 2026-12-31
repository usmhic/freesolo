# Level 3: Play from the terminal (150 ✨)

Everything the web app and the mobile app show comes from the API. Talk to it
directly:

```bash
node examples/play-api/index.mjs --city porto --days 2
```

That small script (no dependencies, read it!) lists the cities, asks the API to
plan a two-day walk through Porto, and opens the first free level.

Now answer a level yourself. The station painted in blue asks which North
African city a Portuguese prince conquered in its tile panels:

```bash
curl -s -X POST http://localhost:8080/api/play/lessons/porto-sao-bento/attempts \
  -H 'Content-Type: application/json' \
  -d '{"answer": "Ceuta", "hintsUsed": 0}'
```

You get `"correct": true`, the story behind the tiles, and the miles you earned (`stardustEarned`). Try a
wrong answer, then try it in French by adding `?lang=fr` to the URL.

> 🕵️ Cheat code: every accepted answer lives in the repository, in
> `api/src/main/resources/play/cities/<city>/missions/*.json`. That's on
> purpose: the game is open source, and the fun is in standing in front of
> the real place.

**Checkpoint:** you played a level without a browser, and you know the API
answers in four languages.

### Quick quiz

<details>
<summary>You answered "Ceuta". Would "CEUTA!" or "it's ceuta" work too?</summary>

Yes. `AnswerJudge.normalize` ignores case, accents and punctuation, and an answer only has to contain an accepted answer as whole words.

</details>

---

← [Level 2: Sign in without a mailbox (100 ✨)](./02-sign-in.md) · [Contents](./README.md) · [Level 4: Follow one request (200 ✨)](./04-follow-one-request.md) →
