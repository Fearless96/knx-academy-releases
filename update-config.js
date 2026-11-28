/* Update server configuration (read by the app AND by the Windows updater).
   manifestUrl : HTTPS address of update.json. The host must allow CORS (GitHub raw / GitHub Pages / most CDNs do).
   Leave empty to disable updates.                                                            */
const UPDATE_CONFIG = {
  manifestUrl: 'https://raw.githubusercontent.com/Fearless96/knx-academy-releases/main/update.json',
  channel: 'stable',
};
