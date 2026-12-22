# Level 6: Watch it breathe (150 ✨)

How would you know if the game got slow? Start the optional metrics stack:

```bash
MANAGEMENT_ENDPOINTS=health,info,prometheus docker compose --profile observability up -d
```

Open Grafana at http://localhost:3003 and the "FreeSolo API" dashboard. Now
make some traffic:

```bash
for i in $(seq 1 50); do curl -s http://localhost:8080/api/play/cities > /dev/null; done
```

Watch requests per second jump and the p95 latency line settle. Every panel is
a Prometheus query; click a title, then Edit, to see it.

**Checkpoint:** you can name the slowest endpoint you've hit so far. Read
[docs/scaling.md](../scaling.md) to see what you'd change first if that number
got worse with more players.

### Quick quiz

<details>
<summary>Requests per second doubled and p95 latency stayed flat. What's your next move?</summary>

Nothing yet: the API is coping. Act when latency or the database connection panel climbs with traffic; docs/scaling.md lists the steps.

</details>

---

← [Level 5: Write your own mission (250 ✨)](./05-write-a-mission.md) · [Contents](./README.md) · [Level 7: Boss level, ship a change (300 ✨)](./07-boss-level.md) →
