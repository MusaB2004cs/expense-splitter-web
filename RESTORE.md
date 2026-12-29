# Restoring an earlier design

Before each new direction was built, the design as it stood was saved on GitHub. Nothing below needs anything but git. Run the commands in the repository folder.

| Design | Saved as | Commit |
| --- | --- | --- |
| **L «الخلاصة»** (round 3, the design before G + H) | tag `backup-before-G`, branch `backup-before-G`, tag `redesign-v3` | `fc03933` |
| **v2** (round 2, made silent in round 3) plus the round-3 prototypes | tag `backup-before-L`, branch `backup-before-L` | `efbf30c` |
| v2 exactly as published in round 2, still with sound | tag `redesign-v2` | `43b12c3` |

`main` was never touched (`3c51dec`), so there is nothing to restore there. The current design, G + H «السدو والقهوة», is on `creative-redesign` and is tagged `redesign-v4`.

A branch and a tag share each backup name, so the commands write `refs/tags/…` wherever git could otherwise warn that the name is ambiguous.

## Look at an older design without changing anything

```sh
git fetch origin --tags
git switch backup-before-G      # L
git switch backup-before-L      # v2
```

Serve the folder as usual (for example `php -S localhost:5500`) and open it. Go back to the current design with `git switch creative-redesign`.

## Bring L back on creative-redesign, keeping the history (recommended)

```sh
git switch creative-redesign
git revert --no-commit refs/tags/backup-before-G..HEAD
git commit -m "Restore design L"
git diff --stat refs/tags/backup-before-G HEAD
git push origin creative-redesign
```

The `git diff` line should print nothing: the files are then exactly as they were at the backup. G + H stays reachable through the tag `redesign-v4`.

## Bring v2 back on creative-redesign, keeping the history

```sh
git switch creative-redesign
git revert --no-commit refs/tags/backup-before-L..HEAD
git commit -m "Restore design v2"
git diff --stat refs/tags/backup-before-L HEAD
git push origin creative-redesign
```

Again the `git diff` line should print nothing. This also removes this file, which stays in the history. L stays reachable through `redesign-v3`, and G + H through `redesign-v4`.

## Or put creative-redesign back exactly where it was (rewrites the branch)

```sh
git switch creative-redesign
git reset --hard refs/tags/backup-before-G      # L; for v2 write backup-before-L
git push --force-with-lease origin creative-redesign
```

This drops the newer commits from the branch; they stay reachable through their tags (`redesign-v3` for L, `redesign-v4` for G + H).
