# Level 5: Write your own mission (250 ✨)

Pick a place you know in one of the five cities, or invent a practice one.

```bash
node scripts/new-mission.mjs porto my-first-mission
```

That creates `api/src/main/resources/play/cities/porto/missions/08-my-first-mission.json`
with every field in all four languages. Fill it in, using the
[content guide](../../api/src/main/resources/play/README.md) and an existing
mission next to it as a model. The essentials:

- a `challenge` a player can answer by looking around on the spot;
- `accepted` answers, in every language and spelling people might type;
- one to five `hints`, the most revealing last;
- a short `story` and at least one `sources` link.

Now let the robots check your work:

```bash
cd api && mvn test -Dtest=PlayContentTest
```

(You need PostgreSQL for the full test suite but not for this test.) Leave a
language out on purpose and run it again: the error names the file and the
field. The API refuses to start with the same message, so broken content never
reaches players.

New missions start locked (`"free": false`) until a player unlocks the city
pack. For practice, set `"free": true`. Restart the API
(`docker compose up --build api`) and play your mission with the curl command
from level 3, changing the id to `porto-my-first-mission`.

**Checkpoint:** your mission appears at http://localhost:3002/play/porto
and accepts your answer. (Don't commit the practice mission unless it's real.)

### Quick quiz

<details>
<summary>You renamed `05-lello.json` to `03-lello.json`. Do players lose progress?</summary>

No. Progress is stored by mission `id`, not by file name; the number only sets the order.

</details>

---

← [Level 4: Follow one request (200 ✨)](./04-follow-one-request.md) · [Contents](./README.md) · [Level 6: Watch it breathe (150 ✨)](./06-watch-it-breathe.md) →
