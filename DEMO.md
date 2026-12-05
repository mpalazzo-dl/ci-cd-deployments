# Demo: content model changes in CI/CD

## Setup (once)
- Aliases: `master` (production), `dev` (under test)
- GitHub: secret `CF_CMA_TOKEN`, variable `CF_SPACE_ID`
- `contentful login` · `contentful space use -s <space-id>`

## Run it
1. **Branch + environment**
   - `git checkout main && git pull && git checkout -b feature/article-subhead`
   - Contentful: create environment `article-subhead` from `master`; add it to the API key
   - `.env.local`: `NEXT_PUBLIC_CF_ENVIRONMENT=article-subhead`
2. **Model:** Article → add **Subhead** (Short text, `subhead`); fill it on one article
3. **Code:** add the Subhead UI · `npm run dev` · view the article
4. **Merge show:** `contentful merge show --se article-subhead --te master`
5. **Merge export:** `contentful merge export --se article-subhead --te master`
6. **Git:**
   ```bash
   git status
   git add -A && git commit -m "feat: add subhead to Article"
   git push -u origin feature/article-subhead
   ```
7. **PR** to `main`
8. **Watch "PR test environment":** clones production into `pr-<n>-<sha>`, migrates, points `dev` at it
9. **Merge the PR**
10. **Watch "blue/green release":** clones production into the next `v_` env, migrates, swaps `master` + `dev`
11. **Show the swap:** Settings → Environments
12. **Clean up:** `.env.local` back to `master`; delete `article-subhead`

## Rollback
```bash
contentful space environment-alias update -a master -e <previous-env>
```
