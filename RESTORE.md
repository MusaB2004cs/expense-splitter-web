# Restoring the design from before L

Before direction L was built, the design as it stood was saved on GitHub twice, both at commit `efbf30c`:

- the tag `backup-before-L`
- the branch `backup-before-L`

That commit is redesign-v2 (silent since round 3) plus the round-3 prototypes in `concept/round3/`. `main` was never touched (`3c51dec`), so there is nothing to restore there.

The branch and the tag share a name, so the commands below write `refs/tags/backup-before-L` wherever git could otherwise warn that the name is ambiguous. Run them in the repository folder.

## Look at the old design without changing anything

```sh
git fetch origin --tags
git switch backup-before-L
```

Serve the folder as usual (for example `php -S localhost:5500`) and open it. Go back to L with `git switch creative-redesign`.

## Bring the old design back on creative-redesign, keeping the history (recommended)

```sh
git switch creative-redesign
git revert --no-commit refs/tags/backup-before-L..HEAD
git commit -m "Restore the design from before L"
git diff --stat refs/tags/backup-before-L HEAD
git push origin creative-redesign
```

The `git diff` line should print nothing: the files are then exactly as they were at the backup. This also removes this file, which stays in the history. L itself stays reachable through the tag `redesign-v3`.

## Or put creative-redesign back exactly where it was (rewrites the branch)

```sh
git switch creative-redesign
git reset --hard refs/tags/backup-before-L
git push --force-with-lease origin creative-redesign
```

This drops the L commits from the branch; they stay reachable through the tag `redesign-v3`.
