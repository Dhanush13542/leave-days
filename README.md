# Leave days

Counts how many leave days a leave uses. It is also a test of the whole path from a Jira task to production, with the same
release scripts as the attendance system.

```
npm install
npm start          # http://localhost:3000
npm test           # rules and API
npm run test:browser
```

## The path of a change

1. A task in Jira, for example `KAN-36`.
2. A branch and a pull request with that key. **CI** runs the tests. A failed check blocks the merge.
3. After the merge, Render puts the version on staging, and **Staging** checks that this version really runs there.
4. **Release to production** (Actions → Run workflow) refuses a version that did not pass staging, waits for approval, deploys it,
   checks it, and puts the old version back by itself if anything fails. Then it writes a release tag.
5. **Roll back production** goes back one version.

Each step sends a line to Slack.

## Set up once

1. **Render → New → Blueprint:** choose this repository. `render.yaml` makes `leave-days-staging` and `leave-days`.
2. **GitHub → Settings → Secrets and variables → Actions**

   | Kind | Name | Value |
   |---|---|---|
   | Variable | `STAGING_URL` | Address of `leave-days-staging` |
   | Variable | `PRODUCTION_URL` | Address of `leave-days` |
   | Variable | `PRODUCTION_SERVICE` | Service id of `leave-days` (starts with `srv-`) |
   | Variable | `JIRA_KEYS` | Your Jira project key. `KAN` when empty |
   | Secret | `SLACK_WEBHOOK_URL` | A Slack incoming webhook. Without it nothing is sent |

3. **GitHub → Settings → Environments → New: `production`.** Add yourself as required reviewer, and add the secret
   `RENDER_API_KEY` there, not under the repository secrets.
4. **GitHub → Settings → Branches:** protect `main`: require a pull request and the check `ci`.
