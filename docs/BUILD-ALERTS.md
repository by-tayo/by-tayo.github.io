# Build failure alerts

When a Cloudflare build of this site succeeds or fails, a message is posted to a private Discord channel. A broken deploy is noticed without opening the dashboard.

Status as of 2026-12-21: working. The success alert and a simulated failure alert were both tested end to end.

## How it works

```mermaid
flowchart LR
  build["Workers Build<br/>by-tayo-github-io"] -->|build.succeeded, build.failed| sub["Event subscription<br/>site-builds"]
  sub --> queue["Cloudflare Queue<br/>builds-event-subscriptions"]
  queue --> worker["Notifier Worker<br/>private repo"]
  worker -->|HTTPS webhook| discord["Private Discord channel"]
  worker -.->|read-only API token| api["Cloudflare API<br/>build log excerpt"]
```

| Piece | What it does | Where it lives |
| --- | --- | --- |
| Event subscription `site-builds` | Sends `build.succeeded` and `build.failed` events for the `by-tayo-github-io` Worker to the queue | Cloudflare dashboard, on the queue's Subscriptions tab |
| Queue `builds-event-subscriptions` | Holds events until the notifier reads them | Cloudflare dashboard |
| Notifier Worker `workers-builds-notifications-template` | Reads each event, formats a message and posts it | Private GitHub repository `by-tayo/workers-builds-notifications-template`, built and deployed by Workers Builds from its `main` branch |
| Discord webhook | Accepts the post into a private channel | Discord channel settings |

The Worker keeps the name of the Cloudflare template it started from. For the same reason its secret is called `SLACK_WEBHOOK_URL`, even though it holds a Discord webhook URL.

## What the messages show

- **Success:** a green check and "Production Deploy", the Worker name, a link, the branch and the commit.
- **Failure:** a red cross and "Build Failed", a link to the logs, the branch, the commit, the author and the first error line from the build log. The log excerpt needs the optional API token.
- **Cancelled build:** a cancellation notice.
- Started and queued events are ignored.

## Where it came from, and what was changed

The notifier started as Cloudflare's `workers-builds-notifications-template`, created as a private copy with the Deploy to Cloudflare button. The template posts to Slack. Two changes to `src/slack.ts` in the notifier repository made it work with Discord:

1. **Empty message error.** The first live test posted nothing. The notifier's logs showed HTTP 400 with `Cannot send an empty message` (Discord error code 50006). The template sends only Slack Block Kit `blocks`, and Discord's Slack-compatible endpoint ignores them. The fix adds a plain-text copy of the same message.
2. **Link preview clutter.** Discord expanded every link into a large preview card. For Discord webhook URLs the notifier now posts Discord's own JSON format instead: the text as Discord markdown, `flags: 4` (suppress embeds, links stay clickable) and `allowed_mentions: { parse: [] }`, so a commit message or error text can never ping `@everyone`. Slack webhook URLs are handled as before.

The changes have unit tests for URL detection, markdown conversion, the payload shape and Discord's 2000 character limit.

## Testing it

**Real build.** Open the site's Worker in Cloudflare, go to Deployments, open the latest build and choose Retry build. It rebuilds the same commit, so the live site does not change. A message should appear in the channel about a minute after the build finishes.

**Simulated failure.** A real failure would need a broken production build, and preview builds are off. Instead, send a clearly labelled fake event into the queue: Queues, then `builds-event-subscriptions`, then Messages, then Send, with content type JSON. It uses a made-up account id and build id, so it cannot affect the site. Expect a red "Build Failed" message with the TEST commit text and "No logs available", because the build id is fake.

```json
{
  "type": "cf.workersBuilds.worker.build.failed",
  "source": { "type": "workersBuilds.worker", "workerName": "by-tayo-github-io" },
  "payload": {
    "buildUuid": "00000000-0000-0000-0000-000000000000",
    "status": "stopped",
    "buildOutcome": "failure",
    "createdAt": "2026-12-21T21:00:00.000Z",
    "stoppedAt": "2026-12-21T21:00:30.000Z",
    "buildTriggerMetadata": {
      "buildTriggerSource": "push_event",
      "branch": "main",
      "commitHash": "0000000",
      "commitMessage": "TEST: simulated failed build, not a real build",
      "author": "by-tayo",
      "buildCommand": "npm run build",
      "deployCommand": "npx wrangler deploy",
      "rootDirectory": "/",
      "repoName": "by-tayo.github.io",
      "providerAccountName": "by-tayo",
      "providerType": "github"
    }
  },
  "metadata": {
    "accountId": "test-account-id",
    "eventSubscriptionId": "test-sub",
    "eventSchemaVersion": 1,
    "eventTimestamp": "2026-12-21T21:00:00.000Z"
  }
}
```

## Security notes

- **Secrets.** The Discord webhook URL and the API token are stored as encrypted Worker secrets. Neither is in this repository or the notifier repository. Anyone who holds the webhook URL can post to the channel, so treat it like a password. To rotate it, delete the webhook in Discord, create a new one and update the Worker secret.
- **API token.** It is optional and only used to read build details and log lines. Create it with just the two read permissions the template documents (Workers Builds Configuration: Read and Workers Scripts: Read), so it cannot deploy or change anything.
- **Alerts are best effort.** The template always acknowledges a queue message, even when posting fails, so a Discord outage loses that one alert and nothing retries it. The red "Latest build failed" badge in the dashboard and the Live site check workflow are the backstops. On the Workers Free plan, Queues allows 10,000 operations a day and keeps messages for 24 hours, which is far more than one site needs.
- **No public address.** The notifier Worker's `workers.dev` production and preview URLs were turned off on 2026-12-21. It only needs to read from the queue, so nothing on the internet can call it directly.
- **Not in version control.** The subscription, the queue, the Worker secrets and the Discord webhook are set in dashboards. This repository's checks cannot see changes to them, the same as the other Cloudflare dashboard settings listed under "Out of scope" in the [threat model](THREAT-MODEL.md).

## What went wrong along the way

| Problem | Cause | Fix |
| --- | --- | --- |
| The first alert never arrived. The notifier logged HTTP 400, `Cannot send an empty message`. | Discord's Slack-compatible endpoint ignores Block Kit `blocks`, and the template sent nothing else. | Send a plain-text copy of the message (change 1 above). |
| Every alert carried large link preview cards. | Discord expands links by default. | Post Discord's native format with embeds suppressed (change 2 above). |
| The notifier's own first build shows "Latest build failed" with `ENOENT ... package.json`. | Retrying the Deploy button's seed build rebuilds an early placeholder commit that has no `package.json`. The Worker that is running came from a later, successful build. | None needed. Retry a build of the latest commit to clear the red badge. |

## Preview builds and Cloudflare Access

Preview builds are off for both the site and the notifier. If they are ever turned back on, turn on Cloudflare's "Protect with Cloudflare Access" option for the preview URLs first. An unprotected preview URL is open to anyone who has the address, and it can show work that has not been merged. The security checks and the live site check in this repository only look at production.
