/* Local publication settings. Shared layout code lives in theme27.js and press.js. */
window.EDITION27={
  "press": {
    "tiles": [],
    "railCount": 0,
    "mobileMore": false,
    "localRail": true,
    "updates": [
      "headlines",
      "cal"
    ]
  },
  "town": false,
  "statewide": false,
  "local": true,
  "publisher": "The Guitar Doug Report",
  "contact": "webmaster@seattlesinner.com"
};
/* Which calendar an event belongs to (owner, Dec 21, 2026): music runs in the Seattle Music Calendar on page one, everything else under Other Events. */
window.MUSIC27=e=>/^(live|music|concert|jazz|blues|rock|hard rock|hardcore|metal|industrial|goth|indie|alternative|punk|rockabilly|country|americana|bluegrass|acoustic|folk|pop|soul|r&b|funk|rap|hip-hop|reggae|latin|world|classical|choral|chamber|opera|experimental)$/i.test(e.genre||'')||(!/^(festival|film)$/i.test(e.genre||'')&&/\b(big band|concert|old time music|opera)\b/i.test(e.artists||''));
