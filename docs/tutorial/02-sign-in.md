# Level 2: Sign in without a mailbox (100 ✨)

FreeSolo has no passwords. You type your email, get a six-digit code, and type
it back. Locally there's no email service, so the API writes the email to its
log instead.

1. Open http://localhost:3002/admin/sign-in and enter `admin@freesolo.local`.
2. Fetch your code:

   ```bash
   docker compose logs api | grep "sign-in code"
   ```

3. Enter it. You're in the admin dashboard.

Why does that address get admin rights? Look at `ADMIN_EMAIL` in `.env`, then
at `api/src/main/java/com/freesolo/api/config/AdminSeeder.java`: on every start
the API makes sure that account exists with the admin role.

**Checkpoint:** you can see the admin dashboard, and you know where the code
came from (`EmailService.send` checks for `RESEND_API_KEY`).

### Quick quiz

<details>
<summary>Where would the sign-in code go in production?</summary>

To the user's inbox through Resend, once `RESEND_API_KEY` is set. Only without a key does `EmailService` write it to the log.

</details>

<details>
<summary>Which account gets the admin role, and when?</summary>

The one in `ADMIN_EMAIL`; `AdminSeeder` creates or promotes it every time the API starts.

</details>

---

← [Level 1: Wake the city (100 ✨)](./01-wake-the-city.md) · [Contents](./README.md) · [Level 3: Play from the terminal (150 ✨)](./03-play-from-the-terminal.md) →
