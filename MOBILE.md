# Sky Post on phones

## Bring existing players across

1. Open SkyPost.html at its usual path in the same browser and browser profile your children used before. Choose **התקנה וגיבוי** and tap each player to download one JSON file per child. Keep these files private.
2. Once the website is hosted, open its secure link on the phone and install it. Open the new home screen icon while still online. In **התקנה וגיבוי**, wait for **✓ המשחק מוכן גם ללא אינטרנט**.
3. Transfer the JSON files to the phone. In the installed game, choose **ייבוא שחקן מקובץ**, select a file and confirm with **אישור ייבוא**. Select the new player and check the unit and stars. Repeat for each child.
4. Try airplane mode and reopen the game. English speech offline depends on the device having a local English voice. The text and Hebrew translations are stored with the game.

Every import creates another independent profile. Matching nicknames get a number. Saves include recorded progress, not live arcade positions. The two devices do not sync. Export a fresh copy before clearing site data, changing browser or removing the app.

## Install

- Android Chrome users can tap **התקנה** when offered or use [Add to Home screen and Install](https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid&hl=en).
- On iPhone, open the link in Safari, tap Share, choose Add to Home Screen, enable Open as Web App if offered and tap Add.
- **מסך מלא** toggles full screen in supporting browsers.

## Host and maintain

Extract SkyPost-Mobile.zip to a dedicated [HTTPS web origin](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable) or a directory on it. Share the directory URL ending in a slash. Only the contents of web/ belong on the server. Keep the textbook photos and personal backups private. Serve index.html as the directory index, sw.js as JavaScript with revalidation, and manifest.webmanifest as application/manifest+json. Use the same address for future releases. Replace the full bundle together. Open online to download updates and close all game windows before reopening.

For a preview on this computer, run `node serve.cjs` from the project folder, then visit [the local preview](http://127.0.0.1:4173/). Stop with Ctrl+C. This address only works on this computer.

Build the portable file with `node build.cjs`. To build both versions use `node build.cjs --web` with Node 24 and sharp 0.35.5 available. Package the generated files in PowerShell with `Compress-Archive -Path web\* -DestinationPath SkyPost-Mobile.zip -Force`.
