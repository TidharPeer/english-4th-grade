# Sky Post

A Hebrew-language English vocabulary game for fourth graders, with ten arcade games, five units, daily challenges and a star shop. Player profiles stay in browser storage. Players can transfer progress using individual JSON backups.

## Play locally

With Node.js installed, run `node serve.cjs` and open [Sky Post](http://127.0.0.1:4173/). The prebuilt site in `web/` includes all game artwork and works without a backend.

## Rebuild

Use Node.js 24. Edit the source files at the repository root. Changes to generated files in `web/` will be replaced on rebuild.

* Run `node build.cjs` to create the portable single-file game, `SkyPost.html`.
* Run `npm install` and then `node build.cjs --web` to regenerate both versions. Commit the updated `web/` files alongside source changes.
* Serve only `web/` over HTTPS for installation and offline play. See the [mobile guide](MOBILE.md) for installation, updates and player backups.

The [practice map](JET2-PRACTICE.md) describes the vocabulary groupings. This is an independent practice project.
