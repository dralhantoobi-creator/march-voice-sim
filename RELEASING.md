# Making a release

1. Make sure the *tests* and *checks* workflows pass on `main`.
2. Choose the version number (see CHANGELOG.md). Any change to scoring or clinical content that makes results incomparable needs a new MAJOR number.
3. Update, in the same commit:
   - `APP_VERSION` in `src/js/00-version.js` (then run `node tools/build.mjs`);
   - `VERSION` in `sw.js` (e.g. `march-v1.1.0`), so phones fetch the new files;
   - a new section at the top of `CHANGELOG.md`;
   - `reviewed:` in the `GL` source in `src/js/16-lesson.js`, if clinical content was reviewed.
4. Commit, then tag it and publish the release:
   ```
   git tag -a v1.1.0 -m "MARCH simulator 1.1.0"
   git push origin v1.1.0
   gh release create v1.1.0 --title "MARCH simulator 1.1.0" --notes-file <(sed -n '/^## 1.1.0/,/^## /p' CHANGELOG.md | sed '$d')
   ```
5. **Research freeze:** for a study, note the version in the protocol and keep the study phones on it. Every run records `app` and `cv`, so data from any other version can be found and excluded.

The *checks* workflow fails if `APP_VERSION` has no matching section in CHANGELOG.md.
