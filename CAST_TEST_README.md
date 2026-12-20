# Aram Google Cast classroom test

This is an experimental build. The main songs player (35 catalog entries, including both beach versions) has a Cast to TV button. Standalone YouTube pages and the separate Grade 2 standalone player are unchanged. The custom receiver displays the selected song's picture and Tamil line with audio. No physical Cast device was available for testing.

## Set up the test

1. Keep your existing deployed build and the separate rollback ZIP.
2. Deploy this ZIP to your Cloudflare Pages project with your existing HUB_PASSWORD and SESSION_SECRET settings preserved. Keep the protected hub private.
3. In the Google Cast SDK Developer Console, register a Custom Receiver using the HTTPS URL `https://learning.aramtamilpalli.org/songs/cast-receiver`. Register your Chromecast/Google TV device for development and follow Google's reboot instructions. Use your actual deployed host if different.
4. Copy the application ID Google gives you into `songs/cast-config.js`, replacing the empty string, then redeploy. Keep this ID public. The session secret stays in Cloudflare.
5. On a supported Chrome browser, sign into the hub, open a main song, start playback, then tap Cast to TV. Choose the registered receiver on the same network. Test seeking, speed, loop and switching beach versions. Use Disconnect to end the session.

Google's registration guide is at https://developers.google.com/cast/docs/registration and sender setup at https://developers.google.com/cast/docs/web_sender . A Google Cast device is required. Browser/OS support varies. AirPlay and phone screen mirroring remain separate options. Receiver playback rate depends on device support.

## Protection

Only the receiver HTML and JS are publicly accessible. After login the sender requests a single song manifest. Audio and picture links are signed for two hours so the TV can fetch them without a browser login cookie. Anyone with a signed link can use it until expiry. Do not share these links. No student names or login credentials are sent to the TV.

## Rollback

Redeploy the untouched Aram_Learning_All_Song_Players.zip to the same Pages project, preserving the existing secrets. This restores the previous player and removes the Cast routes. Cloudflare deployment history may also allow a rollback.

## Mobile update

The main player now includes Share to TV help. iPhone and iPad browsers use AirPlay screen mirroring instructions because the Google Web Sender SDK does not support iOS browsers. Android users can try Chrome over HTTPS or supported screen mirroring. The Grade 2 அ, ஆ song is now also available in the main Cast-ready player, using its original audio and pictures. YouTube-only standalone pages have sharing guidance; their embedded videos cannot send the custom Aram picture and lyric layout through this receiver. Grades 5 and 6 have no songs in the supplied catalog.
