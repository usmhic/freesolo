# Level 4: Follow one request (200 ✨)

Open http://localhost:3002/play/porto. Here is everything that happens to show
you that page, with the file to open at each step:

```mermaid
sequenceDiagram
    participant B as Browser
    participant W as web (Next.js)
    participant A as api (Spring Boot)
    participant C as Game content (JSON)
    participant D as PostgreSQL
    participant R as OpenRouteService
    B->>W: GET /play/porto
    W-->>B: page shell + CityHub component
    B->>W: POST /api/play/journeys {cityId: "porto", days: 1}
    W->>A: proxied to the API (next.config.mjs rewrites)
    A->>A: JwtAuthFilter reads the session cookie, if any
    A->>C: PlayService.journey → PlayContent (loaded at startup)
    A->>D: your progress (play.fs_lesson_progress)
    A->>R: walking route between the levels (straight lines without a key)
    A-->>B: levels in walking order, split by day, never the answers
```

| Step | Open |
| --- | --- |
| The page | `web/app/(home)/play/[city]/page.tsx`, then `web/components/play/city-hub.tsx` |
| The proxy | `web/next.config.mjs`, the `rewrites()` function |
| Who you are | `api/src/main/java/com/freesolo/api/security/JwtAuthFilter.java` |
| The endpoint | `api/.../controller/PlayController.java`, method `journey` |
| The rules | `api/.../service/PlayService.java` (order, days, locks, progress) |
| The content | `api/.../service/PlayContent.java` reads the JSON files once at startup |
| The route | `api/.../service/RoutingService.java` |
| The data | `api/src/main/resources/db/migration/V6__play.sql` |

Three ideas to take away:

1. **The API owns everything.** The web app never touches the database; the
   mobile app talks to the same endpoints with a token instead of a cookie.
2. **Layers point inward.** Controller → service → repository. Nothing calls
   back up.
3. **Content is code.** Cities and missions are files reviewed in pull
   requests, validated when the API starts.

**Checkpoint:** explain to a rubber duck why the answers never reach the
browser until you've solved a level (hint: compare `LessonCard` and
`LessonView` in `api/.../dto/play/PlayDtos.java`).

### Quick quiz

<details>
<summary>Why can't the browser see the answer before you solve a level?</summary>

The API sends a `LessonCard` (no answers, no story) until you've solved it; `LessonView` only fills in the story, sources and facts afterwards. The accepted answers never leave the server.

</details>

<details>
<summary>The web app checks your session cookie itself. Why doesn't that make it the owner of auth?</summary>

It only verifies the signature with the shared `AUTH_SECRET` to decide what to render. Issuing tokens and every rule about who may do what stay in the API.

</details>

---

← [Level 3: Play from the terminal (150 ✨)](./03-play-from-the-terminal.md) · [Contents](./README.md) · [Level 5: Write your own mission (250 ✨)](./05-write-a-mission.md) →
