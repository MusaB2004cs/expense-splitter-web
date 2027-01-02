# Restoring an earlier design

Before each new direction was built, the design as it stood was saved on GitHub. Nothing below needs anything but git. Run the commands in the repository folder.

| Design | Saved as | Commit |
| --- | --- | --- |
| **v5.3** (round 5.3 with your calls on it, the current design: the coffee pour rebuilt as Saudi coffee is served) | tag `redesign-v5.3`, branch `creative-redesign` | `34ba6c0` (the commit after it only adds its row to this file) |
| **v5.2** (round 5.2, the design before v5.3: v5.1's site unchanged, and round 5.2's measurements) | tag `backup-before-v5.3`, branch `backup-before-v5.3` | `6955f71` |
| v5.2 as tagged (the same design; the commit after it only adds its row to this file) | tag `redesign-v5.2` | `e54d989` |
| **v5.1 «الشريط»** (round 5.1, the same site as v5.2) | tag `redesign-v5.1` | `8148d7f` |
| **v5 «المجلس»** (round 5, the design before v5.1) | tag `backup-before-v5.1`, branch `backup-before-v5.1` | `2acc1ba` |
| v5 as tagged (the same design; the commit after it only corrects this file) | tag `redesign-v5` | `d3104a3` |
| **v4.1 «السدو والقهوة», polished** (round 4.1, the design before v5) | tag `backup-before-v5`, branch `backup-before-v5`, tag `redesign-v4.1` | `b8ed462` |
| G + H «السدو والقهوة» as first built (round 4) | tag `redesign-v4` | `953c134` |
| **L «الخلاصة»** (round 3, the design before G + H) | tag `backup-before-G`, branch `backup-before-G`, tag `redesign-v3` | `fc03933` |
| **v2** (round 2, made silent in round 3) plus the round-3 prototypes | tag `backup-before-L`, branch `backup-before-L` | `efbf30c` |
| v2 exactly as published in round 2, still with sound | tag `redesign-v2` | `43b12c3` |

`main` was never touched (`3c51dec`), so there is nothing to restore there. Round 5.3, the calculator's coffee pour rebuilt, with your calls on it, is tag `redesign-v5.3` and branch `creative-redesign`, both on GitHub. v5.2, the design before it, is saved as `backup-before-v5.3`. Its site is v5.1's, unchanged, so there is nothing of v5.1 to bring back.

A branch and a tag share each backup name, so the commands write `refs/tags/…` wherever git could otherwise warn that the name is ambiguous.

## Look at an older design without changing anything

```sh
git fetch origin --tags
git switch --detach refs/tags/backup-before-v5.3   # v5.2 (v5.1's site), the design before v5.3
git switch --detach refs/tags/redesign-v5.1        # v5.1
git switch --detach refs/tags/backup-before-v5.1   # v5
git switch --detach refs/tags/backup-before-v5     # v4.1
git switch --detach refs/tags/backup-before-G      # L
git switch --detach refs/tags/backup-before-L      # v2
```

Serve the folder as usual (for example `php -S localhost:5500`) and open it. Go back to the current design with `git switch creative-redesign`. In a fresh clone a plain `git switch backup-before-v5` fails ("a branch is expected, got tag"), because the name is a tag as well as a branch; `--detach` with the tag works everywhere and changes no branch.

## Bring v5.2 back on creative-redesign, keeping the history (recommended)

```sh
git switch creative-redesign
git revert --no-commit refs/tags/backup-before-v5.3..HEAD
git commit -m "Restore design v5.2"
git diff --stat refs/tags/backup-before-v5.3 HEAD
git push origin creative-redesign
```

The `git diff` line should print nothing: the files are then exactly as they were at the backup, with v5.2's coffee pour in the calculator.

## Bring v5 back on creative-redesign, keeping the history

```sh
git switch creative-redesign
git revert --no-commit refs/tags/backup-before-v5.1..HEAD
git commit -m "Restore design v5"
git diff --stat refs/tags/backup-before-v5.1 HEAD
git push origin creative-redesign
```

The `git diff` line should print nothing: the files are then exactly as they were at the backup. v5.1 and v5.2 stay reachable through the tags `redesign-v5.1` and `redesign-v5.2`.

## Bring v4.1 back on creative-redesign, keeping the history

```sh
git switch creative-redesign
git revert --no-commit refs/tags/backup-before-v5..HEAD
git commit -m "Restore design v4.1"
git diff --stat refs/tags/backup-before-v5 HEAD
git push origin creative-redesign
```

The `git diff` line should print nothing: the files are then exactly as they were at the backup. v5, v5.1 and v5.2 stay reachable through the tags `redesign-v5`, `redesign-v5.1` and `redesign-v5.2`.

## Bring L back on creative-redesign, keeping the history

```sh
git switch creative-redesign
git revert --no-commit refs/tags/backup-before-G..HEAD
git commit -m "Restore design L"
git diff --stat refs/tags/backup-before-G HEAD
git push origin creative-redesign
```

The `git diff` line should print nothing. G + H stays reachable through the tags `redesign-v4` and `redesign-v4.1`, v5 through `redesign-v5`, and v5.1 and v5.2 through `redesign-v5.1` and `redesign-v5.2`.

## Bring v2 back on creative-redesign, keeping the history

```sh
git switch creative-redesign
git revert --no-commit refs/tags/backup-before-L..HEAD
git commit -m "Restore design v2"
git diff --stat refs/tags/backup-before-L HEAD
git push origin creative-redesign
```

Again the `git diff` line should print nothing. This also removes this file, which stays in the history. L stays reachable through `redesign-v3`, G + H through `redesign-v4` and `redesign-v4.1`, v5 through `redesign-v5`, and v5.1 and v5.2 through `redesign-v5.1` and `redesign-v5.2`.

## Or put creative-redesign back exactly where it was (rewrites the branch)

```sh
git switch creative-redesign
git reset --hard refs/tags/backup-before-v5.3   # v5.2; for v5 write backup-before-v5.1, for v4.1 backup-before-v5, for L backup-before-G, for v2 backup-before-L
git push --force-with-lease origin creative-redesign
```

This drops the newer commits from the branch; they stay reachable through their tags (`redesign-v5.2` for v5.2, `redesign-v5.1` for v5.1, `redesign-v5` for v5, `redesign-v4.1` for v4.1, `redesign-v3` for L).
