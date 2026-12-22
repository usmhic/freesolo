# Images

`screenshots/` holds the pictures used in the main [README](../../README.md). They are WebP,
1440 px wide for desktop and 780 px wide for phone views, to keep the repository small.

## Retaking the screenshots

1. Start the stack with `docker compose up --build` and sign in as the admin
   (see the README's quick start).
2. Add a few fictional sample trips from the admin pages, so the trip pages aren't empty.
   Keep names, prices and dates made up.
3. Copy the value of the `freesolo-token` cookie from your browser, and the id of one trip
   from its page address.
4. From the repository root, run the capture script in the Playwright image (no browser
   install needed):

   ```bash
   docker run --rm --network host -v "$PWD:/work" -w /work \
     -e BASE_URL=http://localhost:3002 -e TOKEN=<cookie value> -e TRIP=<trip id> \
     mcr.microsoft.com/playwright:v1.66.1-noble \
     sh -c "npm i --no-save --no-package-lock playwright@1.66.1 && node scripts/take-screenshots.mjs"
   ```

5. The PNG files land in `screenshots-out/` (git-ignored). Convert each to WebP with the same
   name, for example `cwebp -q 82 -resize 1440 0 landing.png -o docs/images/screenshots/landing.webp`
   (use `-resize 780 0` for the `-mobile` files).

Never capture real people's names, emails or messages. The token is a sign-in credential, so
don't paste it anywhere else and sign out afterwards.
