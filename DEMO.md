# Demo: content model changes in CI/CD

## Setup (once)
- Aliases: `master` (production), `dev` (under test)
- GitHub: secret `CF_CMA_TOKEN`, variable `CF_SPACE_ID`
- `contentful login` · `contentful space use -s <space-id>`

## Run it
1. **Create environment** `feature-subhead` from `master`; add it to the API key; set `NEXT_PUBLIC_CF_ENVIRONMENT=feature-subhead` in `.env.local`
2. **Model:** Article → add **Subhead** (Short text, `subhead`); fill it on one article
3. **UI:** `git checkout feature/article-subhead` · `npm run dev`
4. **Review:**
   ```bash
   contentful merge show   --se feature-subhead --te master
   contentful merge export --se feature-subhead --te master
   ```
5. **PR:**
   ```bash
   git add migrations && git commit -m "feat(model): add subhead to Article"
   git push -u origin feature/article-subhead && gh pr create --fill
   ```
   → Action creates `pr-<n>-<sha>`, runs the migration, points `dev` at it
6. **Merge** → Action clones production into the next `v_` environment, migrates, swaps `master` to it
7. **Clean up:** `.env.local` back to `master`; delete `feature-subhead`

## Rollback
```bash
contentful space environment-alias update -s <space-id> -a master -e <previous-env>
```
