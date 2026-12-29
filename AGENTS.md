# sundaystroke-site: rules for agents

What this repository is and how to build it: [README.md](README.md).

## Working on this site

- Before writing or changing copy, read [PRODUCT.md](PRODUCT.md): it holds the copy rules, including the search phrases the site targets and the pages whose text only the owner approves.
- Before changing how a page looks, read [DESIGN.md](DESIGN.md).
- Reviewers check a diff against [CODING_STANDARDS.md](CODING_STANDARDS.md).
- Tracer screenshots and app captures come from the tracer repo's `origin/main`; the paths are in PRODUCT.md, "Evidence on Hand".
- Merging to `main` publishes the site. "Deploy to GitHub Pages" is the workflow that does it; "Factory PR check" passing on `main` does not mean the page is live.
- After `npm run build`, run `CHROME_PATH=<chrome binary> npm run check:layout`. For before and after pictures add `-- --shots <dir> <paths>`, and `--site https://sundaystroke.com` for the live side; use a separate `<dir>` for each side. Look at the `sheet-*.jpg` files, which show each whole page at half size in columns, and open a full-size PNG only for a detail a sheet cannot settle.

## Test it yourself, Codex looks and draws

Owner's rule, 2026-12-28, for every repository.

- **Test everything yourself, without the owner.** Use the simulator or emulator, a headless browser, a connected device, recorded voice, scripted players and the logs. Hand the owner a check only when no agent can do it, such as their own sign-in or payment, or a device only they can hold. Say what stops you and give exact steps. Always say what was not tested. This does not lift the rules on paid services, releases or other people's data.
- **Test what the owner will really get:** the shipped build, an install that is updated with old saved state as well as a new one, and the live services behind it. A provider that is out of money or quota looks exactly like a broken app, so read the server log first.
- **Always ask Codex** to watch video, judge UX, do or review UI work, and make or judge pictures. Cut a video into frames first and send them in order. Check what it says against the real screen, fix what is right, and show it the result again until nothing important is left. If you are Codex, do this work yourself and do not start another Codex.

```sh
codex exec --skip-git-repo-check -s read-only -C "$PWD" -i a.png,b.png -o out.md < prompt.md
codex exec --skip-git-repo-check -s workspace-write -C <dir> < brief.md
```

The first command judges pictures, with the prompt on stdin. The second makes pictures or UI. Without images, close stdin with `< /dev/null`.
