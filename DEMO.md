# Demo: content model changes in a CI/CD pipeline

A developer adds a **Subhead** field to 📄 Article in their own environment,
builds the UI for it, reviews the model diff with **Merge**, commits the
migration with the code, and lets GitHub Actions take it to production with a
**blue/green alias swap**.

```
feature-subhead ──merge export──▶ migrations/*.js ──PR──▶ pr-<n>-<sha> ◀── dev alias
   (dev env)                         (in Git)              (test env)
                                                    merge ──▶ v_1.2.0-<date> ◀── master alias
                                                              (green; blue kept for rollback)
```

| Workflow | Trigger | Does |
|---|---|---|
| `contentful-pr-opened.yml` | PR to main touching `migrations/**` | Clones the env behind `master` into `pr-<n>-<sha>`, runs the PR's new migrations, points `dev` at it, comments on the PR. Failed migration → env deleted, check fails |
| `contentful-release.yml` | Push to main touching `migrations/**` | Clones the env behind `master` into the next version, `v_<major>.<minor+1>.0-MM-DD-YY` (green), runs the new migrations, swaps `master` and `dev` to green. Keeps the previous env (blue) for rollback; deletes nothing |
| `contentful-pr-closed.yml` | PR closed | Moves `dev` back to production if it pointed at the PR env, deletes `pr-<n>-*` |

## One-time setup

1. **Aliases.** Contentful → Settings → Environments → *Set up alias*. The
   current `master` becomes an environment (`v_1.0.0-12-01-26`) behind a
   `master` alias. Then add a custom alias `dev`. (Done in this space.).
2. **API key.** Settings → API keys → the site's key: enable the `master` and
   `dev` aliases (done for Dev/Local) (and your dev environment while you work in it).
3. **GitHub.** Repo → Settings → Secrets and variables → Actions:
   - secret `CF_CMA_TOKEN`: a CMA token
   - variable `CF_SPACE_ID`: the space id
4. **CLI.** `contentful login` then `contentful space use -s <space-id>` (Merge uses the active space).

## Runbook

1. **Dev environment.** In Contentful create environment `feature-subhead`,
   cloned from `master`. Add it to the API key. In `.env.local` set
   `NEXT_PUBLIC_CF_ENVIRONMENT=feature-subhead`.
2. **Model change.** In `feature-subhead`, 📄 Article → add field **Subhead**
   (Short text, id `subhead`). Fill it on *Shipping Content Models Like Code*.
3. **UI change.** `git checkout feature/article-subhead` (the subhead render is
   already committed there), `npm run dev`, open
   `/en-US/articles/shipping-content-models-like-code`.
4. **Review with Merge.**
   ```bash
   contentful merge show   --se feature-subhead --te master
   contentful merge export --se feature-subhead --te master
   ```
   Export writes `migrations/<timestamp>-<space>-feature-subhead-master.js`.
5. **Commit + PR.**
   ```bash
   git add migrations && git commit -m "feat(model): add subhead to Article"
   git push -u origin feature/article-subhead
   gh pr create --fill
   ```
   Action 1 runs: PR comment shows `pr-<n>-<sha>` and `dev → pr-<n>-<sha>`.
6. **Test.** Editors open the `dev` alias in Contentful; the new field
   is there. (A preview deploy pointed at `dev` shows the UI.)
7. **Merge.** Action 2 clones production, migrates, swaps `master`. The run
   summary shows `master: v_1.0.0-12-01-26 → v_1.2.0-12-05-26` and the
   rollback command. Action 3 deletes the PR env.
8. **Clean up.** Set `.env.local` back to `master`; delete `feature-subhead`.

## Rollback

```bash
contentful space environment-alias update -s <space-id> -a master -e <blue-env>
```

## Things to say out loud

- **Content freeze during a release.** The clone copies content at that
  moment; entries edited in blue while green is being built don't carry over.
  Releases take a minute or two; schedule them, or freeze publishing.
- **Model before code.** The new UI queries `subhead`. Deploy the site after
  the release workflow has swapped `master`, or the GraphQL query fails on the
  old model. In a real pipeline the deploy job `needs:` the release job.
- **Environment limits.** Each PR and each release holds an environment. The
  PR envs are deleted on close; release envs are kept, so delete old `v_` envs yourself. Count them against the plan's limit.
