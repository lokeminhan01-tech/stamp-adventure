# Stamp Adventure • GitHub and Render

This is a fresh, self-contained deployment. It does not import records, login credentials or tag URLs from the private ChatGPT site.

1. Extract the ZIP. Create a private repository on GitHub. Upload the extracted contents so package.json, render.yaml, server.mjs and client.js sit at the repository root. Include the licenses folder. Commit the files.
2. In https://dashboard.render.com/blueprints create a new Blueprint. Connect GitHub and select the repository. Set ADMIN_PASSWORD to a unique random password of at least 16 characters in Render only. Review the charges before confirming. This configuration uses one paid Starter web service in Singapore with a 1 GB persistent disk.
3. Check that the disk is mounted at /var/data and DATA_DIR is /var/data. Without it, new deployments may erase data. Never put passwords, the data folder or event exports in GitHub.
4. Open the service URL followed by /admin. Sign in. Create a trial event first. Upload the JPEG background and PNG or JPEG logo, set the count and names, then save. The count locks on first registration. Create a separate event for the live session.
5. In Station links, display the registration QR at the entrance. Write the individual station URLs as URL records on the NFC tags. Use the final domain before programming tags. Guests must keep the same browser and device. Test with iPhone and Android.
6. Share the private crew link under Redemption only with trusted staff. Scan the completed guest QR or type the gift code. Confirm once, then hand over the gift only on success.
7. Dashboard updates every five seconds. Close the event and export CSV. Timestamps are UTC. Keep the CSV private. A CSV is a report, not a full system backup. Keep separate database backups before changing the disk or service.

## Operations
One Node 24 process with SQLite. Images and data share the disk. Monitor disk space. Sessions expire after 12 hours or a restart. Static NFC URLs can be shared. Each browser profile can register separately. Redemption is single-use per passport, not per verified identity. Use supervised stations for valuable prizes. Test at expected attendance before going live. Avoid deploying changes during an event.

## Local verification
Use Node 24. Run npm test for a temporary isolated test. For local use set ADMIN_PASSWORD in your shell and run npm start. Open http://localhost:3000/admin. Use HTTPS for camera access outside localhost. No runtime packages are required. Deployment uses the bundled client.js, client.css and api.mjs. For source edits run npm install and npm run build, then npm test and commit the updated bundles. Never commit node_modules or data.

## Stamp positions and icons
Under Setup, tap a coloured icon to choose from 36 symbols. Position 1 is the first slot at the top left. Use Position on mobile or drag a stamp onto another slot in the desktop preview. Other stamps shift to make room. Reset order restores the original station sequence without removing icons. Save event to apply changes. Guest phones show changes on reload or the next tap.

For an existing Render installation, update the files in the same repository and service. Keep the existing domain, disk and DATA_DIR. No database reset or tag rewrite is required. Back up your data before deploying and avoid deploying mid-event. Existing events retain their original icons and order until you edit them.

## Phones without NFC
Display the corresponding QR from Station links at every booth. It contains the exact same URL written to the NFC sticker. After registration guests can press an uncollected stamp or its Scan QR button, grant camera permission and scan that station's code. The browser checks the origin and event. The server checks the chosen station before granting the stamp. Camera access requires HTTPS on phones. If blocked, enable camera access or scan with the phone camera and open the link in the original browser. Test at the venue before opening.
