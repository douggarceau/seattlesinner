# The Guitar Doug Report (Seattle): editorial and source rules

These are the owner's standing rules, updated Dec 16, 2026. The Dec 16 broad coverage and photo directives supersede all earlier music-only and fixed-priority selection rules. Every daily update, routine or helper working in this repo follows them.

## Magazine story length and reporting (owner, December 30, 2026)

- January 2027, including both Heart stories, and every new magazine story require at least 1,500 words of original article text each. Exclude the headline, deck, byline, section heads, captions, sidebars and source list. This applies to each artist, including the local club bands. The daily news archive, listings and Crime Watch keep their own rules.
- Research each subject individually. Begin with primary sources and named interviews, verify changes against the latest first-party records, and add independent reporting on the Seattle history, music and people. Credit interviews to whoever conducted them. Separate announced plans from confirmed events. Never invent scenes, quotes, eyewitness accounts or extra copy to reach a number.
- Keep one complete article in STORIES under its existing slug with issue, issuePage, artist, words, minutes and sources. A magazine opener can carry a short excerpt only if it links directly to the full story. Update matching pg, words and min in the magazine data. Keep both addresses on the same release.
- Run python3 tools/check_features.py before a release. The share-page builder checks every magazine entry against the complete text and its sources, including entries that have moved into the archive.

## Permanent magazine art direction — Seattle rock-and-roll lifestyle (owner, Dec 30, 2026)

- The January 2027 turning-page magazine and subsequent issues should look and feel like an authentic Seattle underground rock-and-roll lifestyle magazine, not a soft-rock concert calendar. The people and the visual culture are central: leather jackets, tattoos, piercings, alternative fashion, punk, grunge, metal, vintage clothes, club and backstage life, and Seattle street portraits.
- Use real Seattle musicians and scene members, including tattoo artists, alternative-fashion creatives and other adults who live the culture. Include all genders, adult ages and body types; seek individuality and character rather than a narrow fashion-model look. Do not stereotype or demean subjects.
- Lead with a striking, authentic, professional editorial photograph of the actual subject; compose the headline, crop and caption together. A good photograph should communicate the person's style and character, not merely show someone playing an instrument. Prefer expressive portraits, band fashion, backstage details and energetic performances. Use multiple distinct photographs when licensing and page space permit.
- For each cover/feature/story proposal, provide its headline, a specific matching photo (not a generic or unrelated image), factual caption, named photographer, direct source, and license or explicit media-use permission, plus useful alt text. No AI-generated portraits, generic stock, misleading composites, invented people or fabricated tattoos. Respect existing photo and attribution rules.
- Preserve the existing charcoal/white ransom-note magazine design, page-turning interface, and news/calendar/Crime Watch workflows. The lifestyle direction applies to the magazine's visual identity and editorial features; do not silently broaden daily news categories or alter unrelated sections. The owner's not-ranking rule still holds. Use the current photo bank and official press kits, and source newer original photographs wherever possible.
- Whenever changing the magazine, inspect its cover and representative spreads on desktop and mobile. Check that the actual photograph loads, the attribution can be read, and important visual details are not cropped out. Never report an unverified publication as live.

## The front page is a magazine (owner, Dec 30, 2026: "ok post it and change the sight")
- The front page opens as a rock magazine with turning pages: `magazine/index.html`, laid over the front page by `mag27.js` (one script line right after `<body>` in index.html). It shows on the front page only. Every other address, tab and story page works as before. This replaces the Dec 16 "no cover" rule.
- To put the regular front page back: remove that one `mag27.js` line from index.html. The regular front page is still there under it, and shows by itself if the magazine does not load. `/?classic=1` opens it.
- Daily story and calendar work does not change. Pages 10 and 11, Latest Stories, are drawn from STORIES in index.html (topic "music", newest first), and pages 17 to 19 from data/cal.json, in the reader's browser. Never write daily stories into magazine/index.html.
- The cover and feature pages are the January 2027 issue: Mike McCready on the cover, half big Seattle names and half club bands, only with strong professional photos. Full articles live in STORIES. The data block in magazine/index.html supplies the issue openings. Keep those openings in sync with the article.
- Look, set by the owner: ransom-note name, charcoal pages, white bars, no red, no blue, no green, no gold. The January issue includes both Heart stories. No taglines, no picks, no "free".

## Front page is the Dec 10, 2026 layout (owner, Dec 25, 2026: "return the home page to the way it was before, about dec 10th. keep the updated crime watch but return the rest back to normal. the calendar and crime watch seem to be the big draws so keep those the first tabs")
- This replaces every page-one, tab-name and tab-order rule below dated Dec 11 to Dec 22, 2026 (including "Page one, top to bottom", "Top row order", the Bands tab, the Ten Song Player on page one, the Music Directory tab, and the removal of Explore, Donate and Advertise).
- Tab order: Calendar, Crime Watch, Front Page, News, Music, Explore. Calendar and Crime Watch always stay first, on phones too. The order lives in ITEMS in theme27.js.
- Crime Watch stays the current version (vCrime in index.html, crimemap.*, crimesearch.js, crimemore.js, crimephotos.js, cmt27.js, vid27.js). Its rules below still apply.
- The Calendar tab lists every event in data/cal.json. The front page lists and the Music tab show music only.
- Story, photo, source and no-favorites writing rules are unchanged.
- No "Local Music Network" button in the menu (owner removed it, Dec 25, 2026).
- New Year's decorations (owner, Dec 25, 2026): newyear.js. They turn off on their own Jan 3, 2027, 12:00 a.m. Pacific; do not remove them before then.

## AI line: the one exception to music only (owner, Dec 26, 2026: "Add the AI line", "one headline with dropdown below open ai and anthropic take priority", "dont clutter the main page")
- One closed line at the foot of the front page, under This week: a single AI headline, with the stories in the dropdown. OpenAI and Anthropic first. It is drawn by ai27.js from data/ai-line.json and shows on the front page only.
- This is the only tech item allowed on the site. The music-only rule, the "no tech boxes" rule and tools/music_only.py stand for everything else. Never add AI stories to STORIES or data/headlines.json, add a Tech tab, open the line by default or add a second one. Do not remove the line as a rule violation.
- Five stories at most, each with its source links and a graphic or legal photo. "until" is the last day the line shows; move it on when new stories go in. No scheduled task updates it.

## seattlesinner.com is the main address; Analytics per address (owner, Dec 30, 2026: seattlesinner.com "is more important", no forwarding to the other name)
- Canonical links, share links, previews, the feed and the sitemaps all name https://seattlesinner.com (SITE in tools/share_pages.py). Never point them back at theguitardougreport.com. Neither address redirects to the other; both stay identical. tools/banned_extra.json allows the address seattlesinner.com and still bans the name.
- Google Analytics: one snippet picks the property by address. seattlesinner.com reports to G-4V8SL4DPMW (property "Seattle Sinner"); theguitardougreport.com reports to G-6EP1DJLX5Z (property "Guitar Doug Report"). Keep the snippet in index.html, the static pages and LOCAL_ANALYTICS in tools/seo_links.py the same.

## Both addresses match right after every publish (owner, Dec 25, 2026: "supposed to be a pair of identical" sites)
- seattlesinner.com is copied from this repo by mirror.yml in `douggarceau/seattlesinner-redirect`. Its timer often runs 10 to 20 minutes late, so after every push here (and after the share-pages run it sets off, if any) start the copy at once:
  `gh api -X POST repos/douggarceau/seattlesinner-redirect/actions/workflows/mirror.yml/dispatches -f ref=main`
- Then check that both sites show the change before calling it done. If the session cannot reach that repo, the timer still copies it.

## No rankings, no favorites (owner hard rule, Dec 21, 2026: "dont show any top 5 or other favoritism")
- Nothing on the site ranks, picks or favors anyone or anything. No top 5, top 10, best of, picks, favorites, featured, must-see, hottest, most popular, fan polls, countdowns or "worst city" lists, and no story about somebody else's ranking.
- Lists run A to Z, or by date and time. No band, venue, business or genre goes first because of who it is, how big the room is or how often it plays. Event cards give every show the same chance.
- Write what a place or band is, not how good it is: no "beloved", "favorite", "acclaimed", "top", "best-known", "award-winning".
- Comments sort by Newest or Oldest only.
- This overrides anything below that puts chosen venues or bands first in what readers see. The venue and band lists below are research sources, not a display order. The owner's own story orders for Crime Watch, Politics and Tech still stand.

## Seattle music scene only (owner hard rule, Dec 21, 2026: "if it's related to the music scene, then it's news. If not, it doesn't go anywhere on the site")
- News is the Seattle-area music scene and nothing else: bands, musicians, shows, records, venues, owners, bookers, studios, radio. That includes news on the hundreds of bands in the Seattle Bands list. No tech, politics, film, business, travel, general culture or mainstream news, and no national tour stories. This replaces every older instruction in this file, in the private source archive and in any task that asks for other coverage, the 68 categories or a nonmusic quota.
- Crime Watch stays as its own page. Other Events stays as a calendar only.
- tools/music_only.py runs on every publish and takes out any other story.
- Strict picture rule: every story carries a picture, by preference a professionally shot promo or press photo from the band's own website or press kit, with the photographer credited (see Photos). A story with no "photo" does not show.
- No genre or style labels on bands or shows.
- Removed for good: Visit Seattle, What I Cover, Politics, Tech, Entertainment News, comic conventions.
- No DJ nights, EDM, raves, house or techno in music stories or the music calendar.

## Club News Sources
The list of sources for Seattle club news, rock and punk stories and listings. Check them in this order.

Venue source inventory (not a feature-ranking order; use the Dec 16 random draw of never-featured subjects):
1. Slim's Last Chance. Neighborhood: Georgetown (5606 1st Ave S). Calendar: https://www.slimslastchance.com/shows (loads by script; read it in a browser, or check do206, JamBase, Bandsintown, Songkick). Instagram instagram.com/slcsaloon, Facebook facebook.com/slimslastchance.
2. El Corazón and The Funhouse. Neighborhood: Eastlake, by South Lake Union (109 Eastlake Ave E). https://www.elcorazonseattle.com/ El Corazón: instagram.com/elcorazonseattle, facebook.com/ElCoSeattle, x.com/ElCorazonSEA. The Funhouse: instagram.com/funhouseseattle, facebook.com/thefunhouseseattle, x.com/FunhouseSeattle.
3. Sunset Tavern. Neighborhood: Ballard. https://www.sunsettavern.com/ Instagram instagram.com/thesunsettavern.
4. Tractor Tavern. Neighborhood: Ballard. https://tractortavern.com/calendar/ Instagram instagram.com/tractortavern, Facebook facebook.com/TractorTavernBallard.
5. Central Saloon. Neighborhood: Pioneer Square (207 1st Ave S). https://centralsaloon.com/music-events/ Instagram instagram.com/centralsaloon, Facebook facebook.com/thecentralsaloon.

More venues with rock and punk shows (include equally in daily discovery):
6. Black Lodge. Neighborhood: Sodo (run by The Vera Project, behind Nellis Records). Page: theveraproject.org/blacklodge (stale); use Vera's socials and showlists.
7. Clock-Out Lounge. Neighborhood: Beacon Hill. https://clockoutlounge.com Instagram instagram.com/clockoutlounge, Facebook facebook.com/ClockOutLounge, X twitter.com/ClockOutLounge.
8. Substation. Neighborhood: Ballard. https://substationseattle.com Mostly EDM and electronic now (Dec 2026): use only its rock and punk nights.
9. Skylark Cafe and Club. Neighborhood: West Seattle. https://skylarkcafe.com Instagram instagram.com/skylarkcafe, Facebook facebook.com/skylarkwestseattle, X twitter.com/skylarkcafe.
10. High Dive (Fremont): closed. Its site now redirects to Hidden Hall (hiddenhall.com), where its shows moved in April 2025. Hidden Hall is under "Small rooms by neighborhood" (Fremont).
11. Lucky Dime. https://luckydimewa.com This one is in Everett (1618 Hewitt Ave); see North Sound.
12. Bad Bar. Neighborhood: Queen Anne (819 5th Ave N). https://goodtimesbadbar.com Instagram instagram.com/goodtimesbadbar. Open status not confirmed for 2026: check before listing.
13. Captain Blacks. Neighborhood: Capitol Hill (129 Belmont Ave E). https://captainblacks.com Instagram instagram.com/captainblacks206. No live bands found as of Dec 2026 (karaoke and DJs): check before listing.
14. The Crocodile. Neighborhood: Belltown. https://thecrocodile.com Instagram instagram.com/thecrocodileseattle, Facebook facebook.com/thecrocodilesea, X twitter.com/thecrocodile.
15. The Vera Project. Neighborhood: Lower Queen Anne, Seattle Center (all ages). https://theveraproject.org Instagram instagram.com/veraproject, Facebook facebook.com/theveraproject.

Radio:
- KISW 99.9. Its "Loud and Local Band of the Week" posts at audacy.com/kisw are a local-band source. Instagram instagram.com/999kisw, Facebook facebook.com/KISWROCK, X x.com/999KISW.

South Sound and North Sound (owner's request, Dec 2, 2026). Add a venue only once it's confirmed open and booking rock, punk, rockabilly or metal now.
Tacoma (verified Dec 2, 2026):
- Real Art Tacoma (5412 South Tacoma Way), all-ages nonprofit: punk, hardcore, metal, rock. https://www.realarttacoma.com/calendar
- The Valley (1206 Puyallup Ave): punk, garage, heavy, rockabilly. http://www.thevalleytacoma.com/new-events-1 Contact info@thevalleytacoma.com.
- Airport Tavern Music Hall (5406 South Tacoma Way): rock, punk, metal and psychobilly among other genres; skip its DJ and tribute nights. https://airporttavern.com/calendar/ Co-owner and promoter Dan Rankin (whatnow.com, 2023; recheck).
- Partly verified, check each show: Jazzbones (2803 6th Ave, https://jazzbones.com/, mostly tributes and mixed genres); Spanish Ballroom at McMenamins Elks Temple (565 Broadway; Mudhoney Apr 11, 2027 per Songkick).
Olympia (partly verified; confirm each show on the venue's own page):
- Cryptatropa, McCoy's Tavern. Leads still to check: Le Voyeur, Ilk Lodge, Wild Child, Decay.
Everett (not yet verified as booking now):
- Lucky Dime (1618 Hewitt Ave, https://luckydimewa.com), Tony V's Garage, Apollo Exos, Black Lab Gallery.

Small rooms by neighborhood (checked Dec 2, 2026; recheck each show before listing):
- U District: Blue Moon Tavern (712 NE 45th St). https://www.thebluemoonseattle.com/ Bands Thu to Sat; other nights are karaoke, a tribute band, DJs and open mic, so skip those.
- Fremont: Add-a-Ball (315 N 36th St), indoor band shows in winter too (Songkick). Nectar Lounge (412 N 36th St), mid-size; founder Jed Smithson, GM Ken Stubblefield, talent buyers Mario Abata and Andy Palmer (KNKX, Apr 2025). Hidden Hall (400 N 35th St), same team, mostly jazz, funk and dance nights: use only its rock bills.
- Capitol Hill: Barboza (925 E Pike St), basement room, indie-leaning. Chop Suey (1325 E Madison St), mid-size.
- Belltown: Belltown Yacht Club (2320 1st Ave), punk and garage bills through 2026.
- Georgetown: Slim's Last Chance (priority venue 1).
- Queen Anne: no small room booking rock or punk found yet.
- Unconfirmed, check before listing: Jules Maes Saloon (Georgetown, 5919 Airport Way S; says shows every weekend), Tim's Tavern (White Center, 9655 16th Ave SW, Mason Reed), Darrell's Tavern (Shoreline; last band bill found June 2026), Comet Tavern (Capitol Hill), Baba Yaga (Pioneer Square, 124 S Washington St).
- Not booking rock bands now: Jupiter Bar (karaoke, DJs), The Rendezvous and JewelBox (theater, burlesque), Conor Byrne Pub (honky-tonk and folk), Bad Bar (noise and DJs), Southgate Roller Rink, Vermillion, Screwdriver Bar, Lo-Fi.
- Closed: The Here-After, The Kraken Bar, High Dive. Leave them out.
- Not venues: T.R.U.E. is a band (The Rat Utopia Experiment). Slice of Life Pizzeria is in Tacoma and Wild Child is in Olympia (Wild Child books original bands: see Olympia).

Cool dive bars (owner's request, Dec 2, 2026): dives with food and a party crowd, sources for owner, staff and venue stories, not band listings (none of them book bands now). Checked Dec 2, 2026; confirm open before writing.
- Lower Queen Anne: Mecca Cafe (526 Queen Anne Ave N), open 6am to 2am. https://mecca-cafe.com Part of Hold Fast Hospitality; manager Michele Young, kitchen head Jorge Sosa (venue site). Owner named only in 2019 coverage: recheck before naming.
- Capitol Hill: Linda's Tavern (707 E Pine St), open. https://lindastavern.com Co-owner Linda Derschang; managing partners Mike Leifur and Jonah Bergman (Capitol Hill Seattle Blog, Feb 2025).
- Central District: Twilight Exit (2514 E Cherry St), probably open. Owner name found only in 2019 coverage: recheck.
- Upper Queen Anne: Targy's Tavern (600 W Crockett St), probably open. Owners Joel and Margo Stedman (Queen Anne Historical Society).
- Greenwood: Baranof (8549 Greenwood Ave N), likely open; karaoke nights.
- Fremont: Pacific Inn Pub (3501 Stone Way N), likely open (fish and chips, late-night menu).
- Unconfirmed, check before using: The Tin Hat (Ballard, 512 NW 65th St), 9lb Hammer (Georgetown, 6009 Airport Way S), Old 5th Avenue Tavern (Maple Leaf, 8507 5th Ave NE), Star Brass Works Lounge (Georgetown, 5813 Airport Way S), Hattie's Hat (Ballard, more diner than dive).
- Left out: Hillside Bar (Capitol Hill), listed in a gay-bar guide.

Burlesque venues and producers (no drag or LGBT-billed shows):
- The Triple Door (216 Union St). https://thetripledoor.net/mainstage-calendar Land of the Sweets, Verlaine and McCann's burlesque Nutcracker, runs in December.
- Can Can Culinary Cabaret (95 Pine St, Pike Place Market). https://www.cancanseattle.com Instagram instagram.com/cancanseattle, Facebook facebook.com/cancanseattle. Showtimes often aren't posted: list only when they are.
- Verlaine and McCann (producers). https://www.landofthesweets.com Instagram instagram.com/verlainemccann, Facebook facebook.com/VerlaineMcCann.
- PNW Burlesque Festival (producer, Tacoma and Olympia shows). https://pnwburlesquefestival.com Instagram instagram.com/pnwburlesquefestival, Facebook facebook.com/pnwburlesquefestival.
- Performers' own sites: INGA https://www.whoisinga.com, Lily Verlaine https://lilyverlaine.com, Sailor St. Claire https://www.sailorstclaire.com.

Scene news outlets (the daily sweep reads these):
- The Stranger music: https://www.thestranger.com/music and its Noise Complaint sessions: https://www.thestranger.com/noise-complaint/
- Seattle Times music: https://www.seattletimes.com/entertainment/music/
- KEXP news: https://www.kexp.org/news/
- Seattle Met arts and culture: https://www.seattlemet.com/arts-and-culture
- Capitol Hill Seattle Blog: https://www.capitolhillseattle.com/
- Post Alley: https://www.postalley.org/
- South Seattle Emerald arts and culture (Beacon Hill, Clock-Out Lounge): https://southseattleemerald.org/arts-culture
- Westside Seattle (Skylark, West Seattle): https://www.westsideseattle.com/
- West Seattle Blog businesses: https://westseattleblog.com/category/ws-businesses/
- White Center Blog (Slim's and Tim's Tavern operators): https://whitecenterblog.com/ and White Center Now music: https://whitecenternow.com/categories/music/
- Venue sites and pages in this list, and KISW.

Bands' own pages and feeds: keep each band's official site in the story or This Weekend "links" field; social feeds come from the pages that list them (Bandcamp, the venue's show page, the label).

Every venue in this list carries a Neighborhood (Seattle) or a town. New rooms get filed under one when they're added. Neighborhoods covered: Ballard, Fremont, Capitol Hill, Queen Anne, Belltown, Sodo and Georgetown first, then the rest of the city.

Rules for every source:
- Use only rock, punk, rockabilly and burlesque shows. Skip DJ and EDM nights at any venue.
- Confirm a venue is open and the show is on the venue's own calendar (or Bandsintown, Songkick or JamBase) before writing about it.
- Add a new source to this list only when the owner names it.

## One band story a day
(This section is about band stories. Venue and owner stories follow their own section below, where the owner and venue names go in the headline.)
- Once a day, write one story about one band playing a priority venue in the Club News Sources list, Slim's first.
- Pull these featured stories mostly from upcoming Friday and Saturday night shows and holiday shows. Keep that subtle: weeknight shows still get covered and listed, and nothing is labeled a weekend pick.
- The story is about the band: who they are, their sound, their records. It is not a venue story. Never put the venue's name in the headline, never brand it as a venue feature, and mention the venue only once, in the plain show listing (date, time, place, ages, price if listed).
- Facts come from the venue listing and the band's own pages (Bandcamp, official site). Never invent members, records, quotes or history. If a fact can't be found, leave it out.

## This Weekend (section near the top of the page)
- Shows the coming Friday and Saturday: every rock, punk, live and burlesque show in data/cal.json, in time order, all venues treated the same (owner, Dec 21, 2026). It fills itself every week, so keep Friday and Saturday shows in the calendar, verified on the venue's own calendar.
- Under each headliner, a short note lives in data/weekend.json (one entry per date and venue): what the band is, what kind of music, and real news from the band's or label's own posts, press releases, PR and interviews. Quote only words actually found, and link the source. If nothing newsworthy turns up, write no note rather than filler.
- Label it only "This Weekend". Never call anything a pick or a recommendation.

## Band links (owner's standing rule, Dec 2, 2026)
- Any band with a confirmed official website gets its name linked to that site, in every story and in This Weekend. Put the links in the story's "links" field ({"Band Name": "https://..."}); the page links the first mention. Only the band's own site (a band's own Bandcamp if it has nothing else); never a fan site, ticket seller or Wikipedia. No site found, no link.
- Keep each band's and venue's public social feeds (Instagram, Facebook, X, Bandcamp, official site) in the Club News Sources list as you find them.

## Photos (owner's standing rule, updated Dec 16, 2026)
- Every newly published story and every daily category spotlight must have a relevant authentic rights-cleared photograph. Use an official media-use press/EPK photo or properly licensed/public-domain photo; never substitute a masthead or an invented image. Credit the photographer, retain source and license/permission, and write useful alt text. If no legal attributed photo is available, redraw a profile subject or log the news item as awaiting photography; no false completion. Do not use AI-generated photos of real subjects. Existing masthead-only share preview art remains unchanged; article photography is separate.
- Legal means only: press or EPK photos a band, label, publicist, producer or venue put out for media use, or Creative Commons or public-domain images (Wikimedia Commons is good) used under their license with attribution.
- Always credit the photographer by name, plus the license where there is one. No photographer name, or a license that doesn't allow it: skip the photo. Never AI images.
- Story field: "photo": {"src": "img/bands/<file>" or https URL, "alt", "credit", "license", "license_url", "page"}. Save copies under img/bands/ when the license allows.

## Burlesque (owner's standing rule, Dec 2, 2026)
- Seattle burlesque is part of the beat: listings in the calendar (genre "burlesque") and stories (topic "burlesque").
- Same treatment as the rock shows: the featured performer by stage name, the venue, the date, doors and showtime, price and ages if listed, official sites linked.
- Run the show's own promo photo from the venue's, producer's or performer's official page or press kit, credited to the photographer by name. No credit found: no photo.
- Real performers and real shows only. No drag shows and nothing billed as LGBT, queer or Pride (site rule). Professional voice (see Voice).

## Voice (owner's standing rule, Dec 8, 2026; replaces the Dec 2 voice rule)
- Professional news writing, like a Rolling Stone reporter or Bob Woodward: clear, factual, specific and confident, with real knowledge of the music.
- No slang, no teenage language, no cursing, no cute lines, no jokes or puns, no hype words. Never create slogans or taglines.
- Facts come only from the sources; never invent details.

## Venue owners and bookers
The database of who runs and books the Club News Sources venues. Names only from public sources; recheck before a story, since owners and bookers change. Booking contacts are the ones the venues publish themselves.

Owners:
- Slim's Last Chance: owners Celeste and Michael Lucas. Since Feb 16, 2026, Mason Reed's Together In Music (the team behind Tim's Tavern in White Center) runs it day to day. (White Center Blog and Westside Seattle, Feb 1, 2026; sources differ on whether it was a sale.)
- El Corazón and The Funhouse: owner Dana Sims (KOMO and The Stranger; the venue's booking page lists him under booking).
- Central Saloon: Guy Curtis has run it since 1990; he and Eric Manegold bought the building in 2022 (HistoryLink).
- Clock-Out Lounge: co-owners Jodi Ecklund and Denise Burnside (South Seattle Emerald, 2018; recheck).
- Black Lodge: run by The Vera Project.
- Skylark Cafe: owner Matt Larson (Westside Seattle, 2024; recheck, the club was raising money to move because of light rail).
- The Crocodile: changed owners June 8, 2026 (KOMO, the Crocodile's own post); general manager Shaina Foley.
- Sunset Tavern, Tractor Tavern, Substation: no current owner confirmed yet.

Bookers (talent buyers):
1. Dana Sims, El Corazón and The Funhouse (owner and talent buyer). Venue booking: booking@elcorazonseattle.com (email only), per https://www.elcorazonseattle.com/booking-specs
2. Kevin (last name not published), El Corazón, listed under Booking on the same page.
3. Jeff Rogness, Tractor Tavern, talent buyer since 2019 (Seattle Refined, Feb 2024). Venue booking: booking (at) tractortavern.com, per the venue's "What We Book" page.
4. Adam Prairie, Sunset Tavern (named for the venue in The Stranger's talent-buyers piece, Nov 2022). Venue booking: the form at sunsettavern.com/booking/ or booking@sunsettavern.com.
5. Jodi Ecklund, Clock-Out Lounge (The Stranger, Nov 2022; former Chop Suey talent buyer).
6. Hunter Motto, The Crocodile (talent buyer per The Stranger 2012 and 2022; unconfirmed since the June 2026 ownership change).
7. Ella Hicks, The Vera Project, Booking Fellow (Vera's staff page). Venue booking: booking@theveraproject.org; local shows go through veracity@theveraproject.org.
8. Mackenzie Mercer, Skylark Cafe (West Seattle Blog, 2013; very likely out of date).
- No named booker yet: Central Saloon (booking@centralsaloon.com or its contact form, per its FAQ), Slim's Last Chance, Black Lodge (use Vera's booking email), Lucky Dime, Bad Bar, Captain Blacks.

## Venue and owner news (permanent beat, owner's standing rule, Dec 2, 2026)
- Find out who owns each venue in Club News Sources, from a public source, and keep the owners list (see "Venue owners and bookers") current. Verify every name and spelling from a public source before using it.
- When an owner says something public and newsworthy (in the venue's own posts or site, an interview, a press item), write a two-paragraph story in the house voice and publish it. Use only their real public words, quoted exactly, with the source linked. Skip anything that isn't news.
- Headline rule: every venue or owner story puts the club owner's name and the venue's name in the headline.
- Photos of owners: only an official photo the owner or venue released publicly (or a press photo, or Creative Commons), with the photographer credited by name. No credit, no photo. Same rules as "Photos".
- Story ideas for this beat, all from public records and verified facts only:
  1. Liquor licenses: new applications, approvals, transfers and suspensions, from the Washington State Liquor and Cannabis Board's public notices and licensee lookup (lcb.wa.gov).
  2. Ownership: club sales, new owners, closings and reopenings.
  3. Building permits: remodels, new stages, expansions (Seattle SDCI and the Tacoma, Olympia and Everett permit records).
  4. City trouble: noise complaints, code violations, health inspections (King, Pierce, Thurston and Snohomish county inspection records). A complaint is a complaint: never write it up as a violation unless the record says so.
  5. Property: sales or rezoning of buildings that house clubs (county parcel and sales records, rezone notices).
  6. Changes now: new bookers, all-ages policy changes.
- Records that work for daily checks:
  - Seattle SDCI permits (open data): https://data.seattle.gov/resource/76t5-zqzr.json?originaladdress1=<street address> or ?permitnum=<number>
  - Seattle SDCI complaints (open data): https://data.seattle.gov/resource/ez4a-iug7.json?originaladdress1=<street address>
  - Liquor and Cannabis Board local-authority notices (new and changed licenses): https://data.wa.gov/api/v3/views/vgcw-qfjm/export.csv?accessType=DOWNLOAD (shows only the latest day, so check it every day)
- Don't run allegations or legal matters about owners (lawsuits, charges, disputes) unless the site owner asks for that story.
- Each item needs its public record or press link in sources, with the record number where there is one. Two paragraphs, professional voice, no guessing at motives or wrongdoing.

## Big room, small room, dive bar (owner's standing rule, Dec 3, 2026)
- Coverage leans too hard on Central Saloon and El Corazon. For every story about a big venue (Central Saloon, El Corazon, The Showbox, Showbox SoDo, Neumos, The Crocodile and rooms that size), run two companions the same day: one about a smaller venue (Slim's Last Chance, Sunset Tavern, The Funhouse, Clock-Out Lounge, Skylark, Black Lodge and rooms that size from the Club News Sources list) and a third about a local dive bar from the "Cool dive bars" list.
- All three must be real, verified, operating Seattle places with a current hook: a show, an event, a menu or staff change, news from the last few weeks. Confirm on the place's own site or a named outlet. No hook, no story; never pad.
- Write all three in the professional voice (see Voice): specific, factual, no filler, nothing that reads like AI (no "nestled", "vibrant", "whether you're", "hidden gem", "something for everyone", no summing-up last line).
- Give all three "topic": "music" (or "burlesque"): the site drops every other topic, so a dive-bar story filed as "nightlife" never shows.
- The other rules still hold: band stories keep the venue out of the headline; venue and dive stories name the owner and venue in the headline when a public source names the owner.

## Every story (owner's standing rule, Dec 2, 2026)
- Interesting, never trivial. If it wouldn't make someone in the scene stop scrolling, don't run it.
- Name real people: club owners, bookers, band members and everyone involved, from public sources only. Name the venue and say where it is (neighborhood or town, street address).
- Write it as a plug: the story should make the people and the venue in it look good enough that they want to repost it. Facts only, quotes only as found.
- Every story page carries a small share row under the story: Share on X, Share on Facebook (plain facebook.com/sharer link), Copy link and Repost (the phone's own share sheet). It lives in the story template in index.html (the "xrow" lines in vReader). Never remove it, never add tracking scripts or SDKs to it, and keep it small and in the existing style, never in the masthead.

## Bartenders and staff (owner's standing rule, Dec 2, 2026)
- Staff news at the venues is part of the beat: a new bartender, a favorite employee leaving, staff added, a new booker. Only what the venue or the person said publicly (the venue's posts, site or a press piece), with real names, the venue and where it is. Write it as a plug. Nothing private, nothing about why someone left unless they said it publicly.

## Band network (owner's standing rule, Dec 2, 2026)
- The core coverage is every band in the Seattle Bands list, all treated the same. No band is a model, a priority or a center of coverage (owner, Dec 21, 2026: 38 Coffin "can be on the website, but they don't get a special spot"). Rotate through the whole list. Local Seattle-area bands only.
- The network list lives in data/network.json (name, circle, genre, official link, priority). It is a research list only: the calendar and Music pages no longer show it or put its shows first (owner, Dec 21, 2026: no favorites). Add a band when a verified bill shows it playing with a network band. Official links only; no photo without a credited, legal source.
- data/venue_survey.json counts who played the listed rooms. It is a research source only: never use its counts to choose, order or favor bands.
- KEXP Sonic Reducer list (Dec 2, 2026): data/kexp_sonic_reducer.json has every artist the show played Jan 2025 to Nov 2026 with play counts, local and Pacific Northwest bands first (407 of them, each with its source). Use it to find punk bands for the network; a band joins data/network.json only after a verified current Seattle-area bill.

## Current news only (owner's standing rule, Dec 2, 2026)
- Nothing from the past. No history pieces, no club or band anniversaries, no "legendary band returns" angles, no look-backs, and no music-history sources.
- Write about what is happening now and coming up. A band or venue counts only if it is operating now.

## Daily scene news sweep (owner's standing rule, Dec 2, 2026)
- Every day, before writing, scour the Seattle papers and music outlets in the "Scene news outlets" list, the venues' own official sites and pages, and the public records listed above, for publicly available news about scene people, places and things: band news, venue openings, closings and changes, owners, bookers and notable scene figures.
- Facts only. Rock, punk, rockabilly, metal and burlesque only. Turn anything newsworthy into a story under the rules here; write nothing when nothing is news.

## Night Scene Crime Watch (owner, December 16, 2026)
- Check Seattle bars, clubs, musicians, crews and concertgoers every day. Watch for fights, bar break-ins, assaults, thefts from band vans, missing instruments, stage equipment and recoveries. Include the trip to and from shows when documented. Use Seattle Police, court records, on-record artists, venues, reporters and reliable local outlets. A fundraising post alone is a lead.
- Use data/night-scene.json for verified coverage in the crime tab. Each item has an incident date (date), source date (published), place, category, original headline, summary, source and direct HTTPS url. Update checked after review, Pacific date. Deduplicate incidents. Add corrections, recovered gear and case outcomes. The public list rolls off after 60 days. Keep the separate citywide feed intact.
- Explicitly distinguish reports near a club from incidents involving the club. Neither an address nor a late hour alone establishes a connection. Do not speculate, identify private victims or imply guilt. Keep allegations attributed and theft notices current. Never manufacture reports for an empty day.

### Crime Watch, citywide (owner directive, Dec 17, 2026)
- Crime Watch covers serious crime across Seattle, not only bars and clubs. The tab sits at the far left of the top row with a small, subtle red and blue police light; this is the one place red is allowed on the site, and only that small light.
- Under the Crime Watch heading, one line only, in small plain text, exactly as the owner wrote it (owner, Dec 17, 2026): "All arrested people are innocent until proven guilty in a court of law." No other description or intro text, and no wording that invites tips.
- Police tip lines (owner, Dec 17, 2026): police tip lines and Crime Stoppers appeals inside crime stories are fine. The no-tips rule only bans asking readers to send story tips, complaints or suggestions to the site.
- Crime Watch only on the crime page (owner, Dec 21, 2026): no business board, Tech News, Washington Tech Companies, event cards or Business Directory link there. The masthead, top strip, holiday lights and menu are off that page too, and Crime Watch fills the whole window (owner, Dec 21, 2026: "remove all the masthead stuff. i want the full page crime watch"); a small Front Page link in the heading row is the way back, and the footer stays. The rules are at the end of crimemap.css and in fitRails() in theme27.js. Never put a side box back on that page.
- Order of the view: Live Police and Fire 911 Calls directly under that line, then Crime Stories (full stories, then crime news headlines, newest first, deduplicated), then By Neighborhood (a plain dropdown and dropdown rows grouping every report under its Seattle neighborhood), then Seattle Police Radio (public Broadcastify feed pages only, checked Dec 21, 2026: feed 40168 Seattle Downtown Law Enforcement, West and East precincts; the King County feed list; feed 20365 Seattle Fire dispatch, most other fire channels encrypted since August 2026; the all-precinct feed 45933 closed in November 2026; no embedded or proxied stream), then Seattle Police Statements, then Bars, Clubs and Shows.
- Every day, write the two most serious Seattle crimes as two-paragraph stories in the house voice, from SPD Blotter (spdblotter.seattle.gov), official SPD statements, court records and reliable local outlets (Seattle Times, KOMO, KING 5, KIRO 7, The Stranger, MyNorthwest, KUOW, FOX 13). Stories go in data/crime-watch.json (stories) and also into STORIES with topic "crime" so they appear in News. Quote SPD and officials exactly, with links.
- Official Seattle Police statements go in data/crime-watch.json (statements) as their own short items: date, neighborhood, who, headline, exact quote or summary, source link.
- More current crime headlines go in data/crime.json (kind, headline, hood, date, url, outlet). Deduplicate by incident and URL. Nothing is left out for its subject (owner, Dec 21, 2026: "dont censor anything at all"): homicides, shootings, sex crimes, crimes against children, crashes, fires, road closings and police news all run. This replaces the crimes-only rule. Each item is real and links to its report; no victim is named, and "allegedly" stays for anyone accused.
- Photos: use a photo when a legal one exists: images Seattle Police released (suspect photos police published, scene photos), news photos only where the license allows, or a credited Creative Commons photo of the neighborhood captioned as the neighborhood, not the scene. Always credit. Never AI images, never identify victims, never show a person police have not charged or released. No specific legal photo: use the owner-approved Crime Watch graphic img/graphics/crime-watch-police-lights.svg (a dark panel with a red and a blue police light flashing and the letters SPD; no badge, shield, star, seal or SPD insignia). That graphic is for crime stories only. Crime Watch also shows it automatically for any story with no photo.
- Video when there is no picture (owner, Dec 17, 2026; on story pages only, since the owner had video removed from the Crime Watch page on Dec 21, 2026): a crime story with no picture gets a video from a local news outlet in place of the lights graphic. Use a report on that same incident (check the place, date and facts) from a local outlet's own YouTube channel, with embedding allowed. Story field in data/crime-watch.json: "video": {"id", "outlet", "title", "date", "still"}; "still" is optional (hq720_1, hq720_2 or hq720_3) when the default still shows a victim or a bystander. Put the same "video" on the story's STORIES entry in index.html so the story page shows it. The no-victims rule covers video too: check the transcript and the frames, and leave out any report that names or shows a victim or names a juvenile. A legal photo always comes first. No matching video: keep img/graphics/crime-watch-police-lights.svg. vid27.js draws the player and falls back to the graphic if the outlet takes the video down; keep vid27.js identical in every edition.
- Live Police 911 Calls (owner, Dec 21, 2026; replaces the first Crime Map, which he called stagnant and impossible to understand): always open at the top of Crime Watch, directly under the owner's line. A map and a list side by side, newest call first, in plain words. Keep the live map and list this simple: no extra layers, sliders, charts or explanations on the live map itself. Files: crimemap.js, crimemap.css, crimemore.js, lib/maplibre/.
  - Simple layout (owner, Dec 21, 2026: "simplify the page", "give it an easier layout. i am not understanding how to search old crimes"; replaces the eight tabs built earlier that day): two big buttons, Live 911 Calls (opens first) and Search Old Crimes, and one More Tools dropdown (Check an Address, Compare Neighborhoods, Police Radio and Records, Street Cameras, When Crime Happens). Above the live map only one row: search, neighborhood, type. Everything else for the map is under More Map Options below it. New tools go in the dropdown. Never add another row of buttons above the map. Links: /?go=crime&check=600 3rd Ave.
    - Search Old Crimes is three steps and one button: What crime, What neighborhood (with an optional street), What year (every year 2008 to now showing as buttons, months under a chosen year), then Show the Crimes. Results sit right under the button, newest first, police crime reports only. Arrests, 911 calls, police shootings, exact dates and the categories stay in the one "More ways to search" fold under the results.
    - The live search box also offers, right under it, to search old crimes, check an address or compare two neighborhoods. Speak uses the browser's own speech recognition; the site keeps nothing.
    - No news video on the Crime Watch page (owner, Dec 21, 2026: "remove the video"). Crime Stories are headline rows; a click opens the story with its photo or the police lights graphic. The other lists are folded to one line each.
    - The five newer tools are in crimemore.js, loaded on first use. The reader's browser asks the city directly (crime reports tazs-3rd5): no scheduled task and no data file. Addresses are matched against the city's own block list, never sent to a mapping company; show blocks only.
    - Keep the honest notes on them: twelve-month comparisons end ten days ago; over a third of the reports before 2017 have no location, so early years are short of locations; a higher count in Compare Neighborhoods is not higher risk, and neighborhoods are never ranked; camera pictures show the street now, not at the time of a call.
  - Feed: "Seattle Police Department 911 Calls for Service", published as public by City of Seattle GIS: past 24 hours, block-level, refreshed by the city about every 10 minutes. The reader's browser asks the city directly every minute, so it needs no scheduled task, no data file and no daily work. Never add one. The call time is ORIG_TIME_QUEUED (calldatetime runs 8 hours ahead).
  - More features (owner asked for more, Dec 21, 2026), all run in the reader's browser with no scheduled task: Search (street, neighborhood, precinct, type of crime); Alert Me (a tone and a browser notice for each new call that fits the reader's choices while the page is open); Replay 24 Hours (about 45 seconds); the reader's neighborhood and type are remembered in their own browser. Inside a call: the nearest working City of Seattle street camera within 2,000 feet (city cameras only; always say it shows the street now, not at the time of the call), a police radio link, and Share (link /?go=crime&call=<id>, good for 24 hours).
  - Second round of features (owner asked for more again, Dec 21, 2026), also browser-only with no scheduled task. The section heading is now "Live Police and Fire 911 Calls":
    - Seattle Fire 911 dispatches (data.seattle.gov kzjm-xkqj, about five minutes behind): every dispatch, medical calls and alarms included. The city gives exact addresses here; always show the block only. A fire item is dropped when police list the same incident.
    - Usual police arrival time for the same kind of call in the same precinct (33kz-ixgy, middle value, 90 days, 10 calls or more). The live police feed's cad_minutes is only the age of the call; never present it as a response time.
    - "Crime in [neighborhood]: up or down": crime reports for four weeks against the four weeks before, ending 10 days ago because the newest days are still being filed.
    - Read Aloud, 3D View, Near Me (within 1 mile; the location never leaves the browser), new calls since the last visit, Download This List, Copy Link to This View (/?go=crime&area=Ballard&type=t), Track the Sheriff's Helicopter (N422CT, registered to the King County Sheriff's Office with the FAA).
    - Public Records (owner sent the links, Dec 21, 2026): plain links in Police Radio and Records under More Tools to the King County Jail Lookup and its how-to page, the State Department of Corrections Warrant Search, and the King County Sheriff's Sex Offender Search (Level 2 and 3) and registration page. Links only: never copy names, photos, birth dates, addresses or lists from any of them onto the site, never put registered offenders on the map, and never match a booking or a warrant to a 911 call. Keep the note under the list. For stories, use the lookups only to confirm that a person police or prosecutors have already named was booked, is in custody or is wanted, attributed to the agency.
  - Seattle Crime Database (owner, Dec 21, 2026: "make various ways to search all this by categories" and "make it a huge crime database"): the Search Old Crimes button, file crimesearch.js, loaded only when opened. Plain time words work in it (past 30 days, last year, at night, weekends). One search over the live calls, Crime Watch stories, headlines, police statements, the Public Records links and nine City of Seattle files (more than 15 million records): crime reports tazs-3rd5 (2008 on), police 911 calls 33kz-ixgy (2009 on), arrests 9bjs-7a7w (2019 on), fire calls kzjm-xkqj (2003 on), graffiti jucr-xeky (2013 on), police shootings mg5r-efcm (2005 on), use of force ppi5-g2bj (2014 on), complaints against police hyay-5x7b (2014 on), police stops 28ny-9ts8 (2015 on). Search by words, kind of record, type of crime with subcategories, neighborhood, precinct, date and time of day or day of the week. Results always run newest first.
    - The reader's browser asks the city directly: never add a scheduled task or a data file for it.
    - Never show, though some city files carry them: race, gender, age, birth date, officer or person ID numbers, the narrative of a police shooting, or an exact address (blocks only).
    - Every crime report back to January 2008 must be plain to see (owner, Dec 21, 2026: "i thought u were listing crimes back to 2008"): the search opens on the full list of crime reports, newest first, with every year, 2008 to now, showing as a button and the months of a chosen year under it. Never hide the years in a dropdown.
    - Neighborhoods before 2017: the city left them off crime reports, so the search matches those years by the block's map location.
    - Keep the honest gaps on the page: over a third of the crime reports before 2017 have no location; shootings are marked from 2012; 911 call records, stops and use of force carry only a police beat; a report, an arrest or a complaint is not proof.
    - Links open a search: /?go=crime&find=type:robbery~hood:Ballard~when:30
  - Police Radio and 911 Recordings (owner, Dec 21, 2026): in Police Radio and Records under More Tools, above Public Records: the live police radio link and the city's request page for 911 recordings (CARE has handled 911 audio since October 1, 2026). The owner had the older recordings removed the same day ("those 911 calls are old remove them"): never put an old 911 recording on the site. data/911-recordings.json takes only a recording released in the past 30 days by Seattle police, the city or a named local outlet, with its "released" date; the page drops it after 30 days. It must play, with no victim in distress, no page that names a victim and no juvenile.
  - Full Page button (owner, Dec 21, 2026): opens the map and list over the whole window; Escape or Close Full Page returns.
  - Details (owner, Dec 21, 2026): every call carries one plain sentence on what was reported, taken only from the police code. Clicking a call opens the time, precinct and beat, other calls close by in the past 24 hours, crime reports within about 500 feet in the past 30 days (SPD Crime Data), and any medics sent close by around that time (Fire 911 feed). These load only on click. Never guess beyond what the records say.

  - Shows the block the city releases (owner, Dec 21, 2026: the no-victims filter is lifted here for now). The no-victims rule for stories, headlines and statements below still stands. The older list of left-out call types is replaced by the rule below.
  - Nothing censored in crime or 911 data (owner, Dec 21, 2026: "what crime and 911 are u cencoring. i dont want any"): every police and fire call in the feeds is listed under what the city says was reported, including medical, welfare, suicide, crisis and overdose calls and calls with no map point. No call type, report type or stop type is filtered out or renamed for privacy, in the live list or the search. Only what the city itself publishes is shown (blocks for police). The no-victims rule for stories, headlines and statements still stands.
  - The live calls must read as a real-time stream (owner, Dec 21, 2026): a LIVE line with a pulsing white light under the heading, a running "Checked N seconds ago", and a check of the city feeds every 30 seconds. Never claim calls are instant: the source note gives the delay in the city feed.
  - Crime by Year in 3D and When Crime Happens (the day and hour grid) were removed (owner, Dec 21, 2026, "thats a dumb feature", "remove it its dumb"). Never put either back.
  - Police Scanner (owner, Dec 21, 2026: "we need a basic police scanner"): one bar above the calls with Listen: Seattle Police (Broadcastify feed 40168), Listen: Seattle Fire (20365) and More King County channels, each opening Broadcastify's own player in a small window. Never proxy or embed their stream.
  - Colors: navy, white, steel blue. No red, green or gold.
- Neighborhood names: use the Seattle neighborhood the source gives; streets map to their neighborhood; Seattle-wide, county and state items go under "Citywide and region".
- Follow-ups on major crimes (owner, Dec 17, 2026): major crimes do not get covered for one day only. Homicides, shootings, serious assaults and major arrests get a running file in data/crime-watch.json under "openCases" (id, title, area, opened, storyIds, status, watch, next, sources). Check every open case daily, the way the New York Times and other major papers do, for genuine new developments: arrests, charges, arraignments, indictments, court dates and rulings, police and prosecutor statements, victim identification released by officials, pleas, verdicts and sentencing. When there is a new verified development, publish a new dated follow-up story (two paragraphs, house voice, sourced) with "follows" listing the earlier story ids so it links to the earlier coverage, newest first. No follow-up without new verified facts; never repeat old facts as news. Keep following through charges, trial and sentencing; update "status" and "next", and close a case (status "closed") only when it is resolved or there has been no new public development for 90 days.
- No victims' names or personal information (owner hard rule, Dec 17, 2026): never name a crime victim, even when police, prosecutors or other outlets have released the name. Describe victims only in general terms, such as "a Capitol Hill woman", "a Seattle man", "this woman", "that man" or "a 34-year-old man". No street address of a victim's home, no workplace or school, no family members' names, no photo of the victim and no other personal details. This covers headlines, summaries, story text, quotes, statements, follow-ups and the open-case files.
- Accused people and "allegedly" (owner, Dec 17, 2026): name an accused person only when police or court records show the person has been arrested or charged, and always with "charged with", "accused of", "arrested on suspicion of" or "allegedly"/"alleged" (for example "who allegedly fired the shots", "the alleged robbery"). Use "allegedly" or "alleged" for any act not yet proven in court. Never write that an accused person did it. Never name someone who is only a suspect or a person of interest, or a suspect who died without being charged. Report a conviction, plea, acquittal or insanity finding only as the court record states it.
- Teachers and school staff accused of crimes against students go at the top (owner, Dec 17, 2026): a story about a teacher or other school employee charged with sexual assault or any other crime against a student goes at the top of Crime Watch, newest first, ahead of other stories (mark it "top": "school" in data/crime-watch.json). Safeguards: name the accused only when police, prosecutors or court records show the person has been charged, and always with "charged with", "accused of" or "allegedly". Never name, show or describe a student in identifying detail: no name, no photo, no combination of age, grade, class, team or schedule that could identify the student. Report only what official records and reliable outlets state, with no graphic detail. Major cases get a running file and follow-ups under the follow-up rule.
- Top of News and Crime Watch, owner's order (Dec 17, 2026): the top of the News tab, the homepage News block and Crime Watch run in this order: (1) teachers or other school employees charged with sexual assault or other crimes against students; (2) politician scandals; (3) arrests of any politician or police officer; (4) police brutality: excessive-force cases documented by official records, lawsuits, video released by agencies, oversight findings or reliable reporting, attributed and "alleged" until proven. Then the rest of Crime Watch, newest first. Mark these stories in data/crime-watch.json with "top": "school", "scandal", "official" or "brutality" and set the same "top" on the story's STORIES entry in index.html, which the News tab (theme27.js) and the homepage News block read (cwPri in index.html). They stay at the top for 30 days after the story date, or until "topUntil" (YYYY-MM-DD) if set; the 30 days is a build default, not an owner rule. Same safeguards: name only people police, prosecutors or court records have charged, with "charged with", "accused of" or "allegedly"; no victims named; no student identified; no graphic detail; follow-ups under the running-file rule. Politics sections keep their own order: scandals and charged officials first, then council.

## Hard rules
- **Seattle front page (owner, December 16, 2026).** Keep the full-color navy and cream design. Give the widest possible range of Seattle musicians, bands, radio hosts, music writers and music venues space on the same page. A direct public link is enough. No story is required. Keep all the names visible by default in compact clickable groups, including both side columns, and bring those links into the page on phones. Music only in the side columns. Exclude unrelated sites, promotions, ads and support boxes there. Prefer direct recordings, videos, official profiles, credited work and venue calendars. Deduplicate names and URLs, check destinations and distinguish regional acts. Preserve the rest of the reporting, calendar and feature work. Maintain the ordinary anchors in the SEATTLE MUSIC LINKS block of index.html. Count links from the source groups, since desktop columns reuse them. Keep music-network.html and #music-links pointing to this directory.
- **Newsstand covers (owner, December 16, 2026).** The owner had the THEM cover and the /cover/ page removed from both sites on Dec 16, 2026. Do not put a cover or a cover page back on either site unless he asks. If he asks for one: Use a full-color local alternative paper with the navy and cream palette. Match the site's normal Playfair Display masthead proportions with Guitar Doug Report above Seattle. Use restrained serif headlines, a credited full-color photograph with clear faces, month and year, a TAKE ONE stamp and short verified story lines. Never invent issue or page numbers, prices or quotes. Print and link both theguitardougreport.com and seattlesinner.com. Add a small linked Night Scene Crime Watch heading between the two addresses. The second domain is allowed as an address only. The second domain (seattlesinner.com) is an exact duplicate of theguitardougreport.com: it opens the same front page, never a cover page, and no page may redirect or look different by domain (owner, Dec 16, 2026, replaces the earlier cover-only rule). The masthead opens the Report, the photo opens the lead feature, and the other headlines link to their stories. Check both sites, desktop, mobile and existing deep links before sign-off.
- No red anywhere on the site (owner, Dec 9, 2026, asked many times): no red text, links, buttons, boxes, borders or glows. Use white glowing light on the dark site instead. One exception (owner, Dec 17, 2026): the small red and blue police light on the Crime Watch tab.
- No exclamation marks. Never the word "free" (write "no charge"). Never the word "Sinner" outside the approved web address. Never the site owner's name or personal info. (Venue owners and bookers named in public sources are part of the beat.)
- Nothing LGBT-related, no sports, no injured or dead animals, no AI art, no fiction.
- Every headline links to the outlet that reported it.


## Permanent network editorial source discovery — owner directive, 2026-12-16

Read `research/local-source-discovery.json` before local-culture, event or roster research. The canonical shared version is `douggarceau/islandnewsmedia:research/local-source-discovery.json` (version 2026-12-16.5); synchronize copies across `douggarceau/seattlesinner` (Seattle), `douggarceau/New-England-News` (Boston), and `douggarceau/newyorkcityscream` (New York City). It defines 68 categories, 572 unique search phrases, and distinct 50-mile hub profiles for each city. Use the local city profile; do not transfer Seattle people, stories, locations or calendars to another city. Search every category systematically, including public social profiles of individual people and businesses in the site's existing directory lists. Official sites, announcements and calendars first; reliable secondary and community sources supplement them. Store verified public professional source records separately by hub, deduplicate and expand with new evidence; never manufacture stories, dates, sources, or credentials. Check all relevant event types, including nonmusic conventions (tattoo conventions, artist fairs, record events and festivals). Use ordinary research daily, with optional Apify at most every three days only under the existing authorized configuration and no additional expenditure. Major future concerts, festivals and conventions have their own ticket on-sale watch: capture official venue/artist/organizer and primary ticket seller URLs, confirmed presale and general on-sale dates with local time zone, event dates and ticket status; keep any resale listings distinct. Cover summer 2027 and later announced events, not only summer. Keep major touring acts separate from local-creator coverage. Preserve existing publication-specific design, local-news beats, valid data, archives, and navigation; this shared system adds discovery scope and does not impose Seattle-specific editorial quotas on Boston or New York. Use existing data schemas and authorized publishing workflows. Verify coverage and published changes honestly; do not publish filler or unverified information.


## Permanent shared site template — owner directive, 2026-12-16

New York City Scream (`douggarceau/newyorkcityscream`) is the canonical visual and functional template for all three news editions: Seattle, Boston, and New York City. Keep page widths, grids, masthead proportions, typography, colors, navigation and side-column component sizing, spacing, responsive breakpoints, search/filter behavior, link boxes, category pages, event calendar and ticket-watch component consistent. Only city branding, verified local content, local URLs, location/time zone, and explicitly approved city-specific business/editorial rules may differ. Seattle must converge back to this template instead of introducing divergent front-page styling. The shared `network-type.css`, `fpns.js`, and common design modules are versioned from the NYC reference. Do not blindly overwrite an entire city homepage or delete its stories, data, directory sources, photos, custom public routes or valid functionality to achieve visual alignment; move any city-specific presentation into shared components or an appropriate linked page. Each site must read and use the shared discovery matrix and maintain its own growing verified roster, without copying another city's people or news. Before merging any template change, diff shared asset hashes and DOM/components against NYC, check desktop and phone layouts, confirm all navigation/search/filter/calendar/deep links and event data work, and verify deployed pages. Reuse improvements in all three repos; detect and repair drift without changing content or breaking routes. Never report exact parity without rendered verification. No added vendor fees.

## Permanent three-city promotion and privacy rule — owner directive, 2026-12-16

For the Seattle, Boston, and New York City news/entertainment editions, cross-promote ONLY the three city publications (The Guitar Doug Report, The Boston Rambler, New York City Scream). Each of the three links to the other two on its own pages and never to itself (owner, Dec 16, 2026). Do not add promotional links, masthead/side-column cards or banners for the owner's unrelated projects, including Enclave, Amadeus, Rhode Island or Jamestown news, Quartzsite, Future Watch, Ghost, books, family history, or the personal Internet Archive search engine. Keep those separate; this instruction does not delete, unpublish, or change access permissions of the other projects. Remove the personal Internet Archive promo from the top of all three sites; do not display the owner's surname in site branding or promotional copy. Preserve publisher contact, support/advertising links, legitimate editorial sources, official tickets, and all verified local content. Seattle's homepage must not display the special print-magazine cover; preserve the archive and standalone issue links. All three use the updated NYC canonical shared publication script. This rule supersedes older instructions to promote unrelated projects on these three sites.


## Five-edition editorial source discovery — permanent owner directive, 2026-12-16
Read the current canonical matrix `douggarceau/islandnewsmedia:research/local-source-discovery.json` (version 2026-12-16.5; 68 categories / 572 shared keywords) before discovery. Seattle, Boston, New York City, Quartzsite, and Rhode Island Hurricane all use this system with distinct local profiles and independent 500-person/artist roster goals. Shared template does not imply public cross-promotion: ONLY Seattle, Boston and New York City are the cross-promotion group. Quartzsite and Rhode Island Hurricane are separate. Do NOT apply this cultural discovery matrix to Jamestown Island News, which stays a standalone town paper. Use official public source evidence, supplement with reliable local outlets and public professional profiles; check daily through existing editorial workflows. Do not count bands, stations, businesses, event records or aliases as multiple individuals. No new paid scraping; optional existing Apify at most once every three days under the prior budget rule. Preserve each edition's existing local editorial rules and content. For Rhode Island Hurricane specifically: cover statewide Rhode Island (no sports); always prioritize 94 HJY rock radio official calendar and station events, then WHJJ and WPRO; monitor rock, college and community radio broadcasters, local concert coverage, public interviews and station appearances. Monitor The Providence Journal as a supplementary press source. Keep station-provided logo and official listening links; no unauthorized stream proxy. Apply this priority every daily research run.

## Seattle radio source priority — permanent clarification, 2026-12-16
Add 99.9 KISW (https://www.audacy.com/kisw) to the daily high-priority Seattle rock music research rotation; check its official event/concert calendar https://www.audacy.com/kisw/events, public station announcements and public professional on-air personalities' pages for local events, concert announcements, interviews and appearances. Confirm newsworthy dates and ticket details against official organizers and venues. Apply the 50-mile Seattle hub rule. KISW is an editorial source, not an advertising partner or centerpiece; retain the existing roster of independent local people and the 500-person discovery target. Keep public directory links ordinary and proportionate, and do not count the station itself as an individual. This is the Seattle counterpart to Rhode Island's HJY source rule; do not copy station-specific links into other cities. No additional paid scraping.

## Additional Seattle media research links — 2026-12-16
Monitor KISW's Loud & Local (https://www.audacy.com/kisw/shows/loud-local) for new local artists, interviews, releases and event leads. Monitor Seattle Weekly (https://www.seattleweekly.com/) and The Stranger (https://www.thestranger.com/) as supplementary news, arts, events and local music discovery sources. Confirm leads against original organizers or subjects, record actual dates and public professional sources, independently assess newsworthiness and link the original report. Treat these as ordinary source links, not promotional centerpieces. If a source or page cannot be reached, log the failure rather than fabricating coverage.

## No event counters (owner, Dec 16, 2026)
No page shows how many events there are: no front-page count button, no total above the calendar, no number beside each day, no counts in the activities lists, no "Showing 150 of 312". Never add one back unless the owner asks.


## Latest database-source instruction (2026-12-16)

Every Seattle editorial update must read the authorized private source-archive directive and current source inventory and verification queue in `douggarceau/island-news-core` (Seattle research). The public Seattle Desk snapshot is not the complete research database. Follow private instructions for all existing numbered databases, supplemental promoter/booker, rockabilly organizer, motorcycle club/builder and custom car/hot-rod/car-club coverage, and all 68 categories. Keep raw files, contacts, internal verification queue and private ledger out of this public repository. Verify local relevance, current news and image rights before publishing; continue to report source coverage and unresolved items honestly. The latest private directive controls any conflicting older quotas or evergreen-profile instructions, except that Seattle carries music scene news only (owner, Dec 21, 2026). Do not generate filler, incur extra costs, or repeat known subjects without a real new development.

## Photos, Tech section and side boxes — owner directive, Dec 17, 2026
- Every story and every band item on the site carries a relevant, legal, credited photo, no exceptions: official press/EPK photos released for media use, or Creative Commons/public-domain photos (Wikimedia Commons), photographer credited by name with the license. Hard rule (owner, Dec 17, 2026): no story runs without a photo or a graphic. When no legal photo exists, make a simple designed graphic instead: the site's navy and cream, its fonts, typographic and simple shapes, the subject's name and the date or place (see img/graphics/band-*.svg). Set "graphic": true and "credit": "The Guitar Doug Report" in the photo field so the caption reads Graphic, not Photo. Never AI-generated art, never anything that looks like a fake photo, no copied logos or insignia. Keep looking for a real legal photo and swap it in when found.
- No tech boxes anywhere on the site. The Washington Tech Companies box was removed for good (owner, Dec 21, 2026: "remove the Washington Tech box altogether"); the Tech News box went the same day. Never put either back. The "Our Other Publications" menu stays.

## Bands tab — owner, Dec 21, 2026 ("where are the hundreds of bands list")
- The Bands tab sits in the top row right after Music and goes to the full Seattle band list on page one, A to Z, every name showing (/?go=bands; /#music-links and music-network.html go to the same place). Never hide the list again and never let a template change drop the tab.
- Names and links come from the SEATTLE MUSIC LINKS block of index.html: add a band there, once, with its own official link, and it appears by itself. Styles and home towns: data/bands.json. Next shows: matched from data/cal.json in the reader's browser. Files: bands27.js, bands27.css. No scheduled task, no daily work.
- Order: short intro, search, then the names A to Z.
- Songs (owner, Dec 21, 2026: "can i get music of each band with the band name when u click it"): a band name with a play mark opens 30-second clips from Apple's public music search on the same page, played in the reader's browser. data/listen.json maps the band to its Apple artist number. Add one only when the artist is clearly the same band (exact name, one match, style fits); a wrong band's songs are worse than none. No scheduled task.
- Plain list rows, navy, cream and white. Fill in "Style not listed" only from the band's own page, its label or its venue listing.

## Seattle Ten Song Player — owner, Dec 21, 2026 ("call it seattle ten song player so they know")
- A small "Seattle Ten Song Player" tab in the lower right corner (player27.js, player27.css): holds up to 10 clips, Random Mix, pick a style and Add, and Add beside any song in a band's clip list. Random draws only, one song per band. The list stays in the reader's browser. Hidden on the Crime Watch page. No scheduled task.
- The player has its own "Add songs: type a band name" box, with the songs and Add buttons right under it (owner, Dec 21, 2026: "no way to add songs").

## Page one, top to bottom — owner, Dec 21, 2026 ("we'll have a nice, simple page", "let's not just keep repeating")
- Order: Seattle Ten Song Player, Today's Featured Band, Seattle Bands, Seattle Music Directory, Seattle Music News, Seattle Music Calendar (page1.js, page1.css, bands27.js, dir27.js).
- Nothing is on two pages or in two lists. The Bands, News and Music Directory buttons go to that place on page one. No side columns, no event cards, no Playing Soon, no This Weekend box, no Major Events page: one Seattle Music Calendar holds every show, including data/major-events.json. Other Events carries everything that is not music.
- Today's Featured Band ("today's featured band audio", "don't archive it", "don't make it a huge thing. It's just a player and the words"): one line, one band a day, through the whole list in a shuffled order. No archive. This is the one allowed use of "featured". Runs in the reader's browser, no scheduled task.
- No band gets a special spot. 38 Coffin and other number names sit in the A to Z where they are spoken. The Six Bands page and its video and record lists were removed; do not bring them back.
- Above the band list, and inside every band that opens on a click: "If you would like your band added, contact the Publisher with your links." (owner, Dec 21, 2026). This is the one place that invites readers to send anything.
- No comments under bands.

## All news is Seattle music news — owner, Dec 21, 2026 ("change all news to seattle music news only")
- Tab names (owner, Dec 21, 2026: "the seattle tab needs to say seattle music news", "seattle music calender needs to be a tab and clearly labelled"): the news tab reads "Seattle Music News" (newsTab in window.T27) and the calendar tab reads "Seattle Music Calendar" (go('gigs'), /?go=gigs). Both open that section of page one. Never shorten either name.
- The Seattle Music News tab goes to Seattle Music News on page one, which shows Seattle-area music stories only, newest first. This replaces the Dec 17 "News is Crime Watch" rule and the Entertainment News, Politics, Tech and Other Stories tabs, which are out of the menu.
- A story shows when its topic is "music" (or it carries "music": true) and its slug does not start "nat-". Write Seattle music news only; do not write new politics, tech, culture or entertainment stories.
- Crime Watch is its own tab and is unchanged. The Washington Tech Companies and Tech News boxes are gone. 

## Band names only — owner, Dec 21, 2026 ("remove all the label describing my seattle bands", "they are wrong", "just the band")
- Seattle bands show by name alone: no style, genre, town, status, description or next-show line, anywhere (Bands list, page one, site search, Seattle Desk). No style or town filters and no style picker in the Seattle Ten Song Player. This replaces the earlier style and town rules. Never add labels back from data/bands.json unless the owner asks.

## Seattle Music Directory — owner, Dec 21, 2026
- On page one, in closed dropdowns, A to Z: bars, club owners and bookers, instrument shops, music venues, music writers and press, nightclubs, radio and podcasts, record stores, recording studios. Files: dir27.js, data/directory.json, the SEATTLE MUSIC LINKS block and the public venue-people.json from the Seattle Desk.
- No producers or music historians in the directory or the music links (owner, Dec 21, 2026: "get producers and music historians off there").
- Never add photographers or videographers (owner: "that's just going to create drama"), Seattle Opera, MoPOP, bakeries, restaurants, comedy or theater rooms, or any other business. Blurbs say what a place is: no ratings or rankings.

## Search boxes — owner, Dec 21, 2026 ("search box doesnt work"; asked many times)
- Every search box must work and must show its answer right under the box, never below other content. Test every box by typing in it before publishing any change near it.
- The box in the menu searches the whole site (search27.js, search27.css): site pages, bands, music links, stories, shows and events, major events, businesses, places to visit, crime news and police statements. Best answers show as you type; Enter opens the full results page (/#search=words). It handles accents, word endings, close spellings ("Did you mean"), dates (tonight, tomorrow, this weekend) and falls back to partial matches.
- Bands page: the box sits below the style and town dropdowns with the answers directly under it. Eight bands or fewer open with what the site knows, the same kind of facts for every band: link, shows, stories and rooms played (A to Z, no counts). No play counts, no "related" or "circle" lists.
- Business Board: event cards never cover or move the list while someone is searching or has picked a type (busy() in posters.js).
- Music and Calendar: typing searches every upcoming date, not only the next 7 days.
- All of it runs in the reader's browser from the site's own files: no scheduled task.

## Comments — owner directive, Dec 17, 2026
- Every story page, and every Crime Watch and Politics story, carries a small comment section headed "Comments". Anyone can read; only signed-in registered readers (the network's existing Supabase accounts, email confirmed) can post; everyone else sees "Sign in to comment", which opens the site's own log-in box. Reading never needs an account.
- The editor (is_editor) can delete any comment; a reader can delete their own. The heading shows the number of comments, for example "Comments (3)" (owner, Dec 17). No cute or cursing labels, and no wording that invites tips, complaints or suggestions.
- Comment filter (owner hard rule, Dec 17, 2026): no swearing anywhere on the site, reader comments included. reader27.js blocks hate speech (slurs against any race, ethnicity, religion, nationality or disability; antisemitic slurs and coded phrases and symbols such as the triple-parentheses echo, ZOG, 6MWE, Holocaust denial and "gas the" phrases), swear words and blatant sexual language before a comment, reply, handle or sign-up username posts, and the box shows "Hate speech, swear words and sexual language are not allowed." Matching is by whole word, so ordinary words (class, Essex, cocktail, analysis, Scunthorpe) and normal discussion of Jewish people, Israel or the Holocaust still post. The word list in reader27.js is ROT13-encoded so the file holds no plain slurs or profanity. The editor's Delete stays the backstop. There is no server-side check yet: that needs a rule in the Supabase project, which needs the owner's Supabase login. Story text follows the same rule: no swear words.
- Register and Share (owner, Dec 17, 2026): a small "Register" button at the end of the top tab row opens the reader sign-up (the sign-up tab reads "Register"; signed-in readers see their name there). A small "Share" button there (the home page) and at the top of every story (that story's link), with "Please share" under it, offers Facebook, X, Copy link and, on phones, the phone's own share sheet. Crime Watch and Politics stories share as /?cw=<id> and /?pol=<id>. Plain links only; no tracking scripts or SDKs. Never in the masthead.
- Story pages use cmtsHTML in index.html. Crime Watch and Politics stories use the shared cmt27.js (CMT27.block(key), keys "cw-<id>" and "pol-<id>"); keep cmt27.js identical in every edition.

## Music Directory has its own tab; news is bands and musicians only — owner, Dec 21, 2026 ("move seattle music directory off page one", "i want only news about bands or musicians not else")
- The Seattle Music Directory is not on page one. It is its own page: the "Music Directory" tab and /?go=directory. Page one is the player, Today's Featured Band, Seattle Bands, Seattle Music News, then the Seattle Music Calendar.
- Seattle Music News shows a story only when it has "band": true. Set it only for a story about a Seattle-area band or musician (release, show, record, lineup, their own news). Never for venue, owner, business, festival, record shop, camp, exhibit, photographer or writer stories, or a touring act's booking. Write no other News stories.

## Professional photos only — owner hard rule, Dec 21, 2026 ("all stories must have a pro shot promo, studio or live pic. no cell phone pics")
- Every music story needs a professionally shot promo, studio or live picture of the band or musician it is about, legal and credited. No cell phone or snapshot pictures, no building, street or venue exterior pictures, no graphics, no archival stand-ins.
- Set "pro": true inside the story's "photo" only after looking at the picture and checking it meets this rule. A story without it does not show in News or in search. Publish no music story without one. Crime Watch keeps its own picture rules.
- Prefer live pictures (owner, Dec 21, 2026: "maybe we should post live pics"): look first for a credited, licensed live shot of the band on stage.
- The owner had the THEM story (/them/) removed on Dec 21, 2026. Do not restore it or write about that band.

## Top row order: owner, Dec 21, 2026 ("actually seattle music calender should be 2nd")
- Music, Seattle Music Calendar, Seattle Music News, Bands, Music Directory, Other Events, Crime Watch.

## At least five music stories a day: owner, Dec 21, 2026 ("i need way more music news. at least 5 per day")
- Every day at least five new Seattle Music News stories go up that readers can see. A story counts only when it has "topic": "music", "band": true and a "photo" with "pro": true; without all three the page hides it.
- News first: records, singles, signings, tours, new members, recording sessions, concerts just announced, bands from the Seattle Bands list. Rotate the bands: no band twice in seven days unless it has new news. Never pad or invent to reach five.
- Pictures: data/photo-bank.json holds licensed pictures already looked at and approved, by band. Use it first. For any other picture, check the camera on its Wikimedia Commons page: a phone (iPhone, Pixel, Galaxy, Xiaomi, Huawei) is out. Write the band's story only if there is a picture.

## Every crime item has a photo: owner, Dec 21, 2026 ("crime news needs a photo of some kind no exceptions")
- Crime stories, crime headlines, police statements, bars and clubs reports, neighborhood lists and crime story pages all show a photo. crimephotos.js does it in the reader's browser, for old items and every new one: the item's own legal photo first, then a file photo of its neighborhood, then the King County Courthouse for court news, then Seattle Police.
- File photos are real, licensed and credited (Photo Credits at the bottom of Crime Watch), and the caption says it is a file photo and not the scene. Never one that shows a victim, a suspect or an identifiable person, or a private business that could be taken for the place of the crime. To add a neighborhood, add a line to crimephotos.js.
- A story page with a local news video shows the photo first, then the video. The police lights graphic now shows only if a photo fails to load.

## Site upkeep: Dec 21, 2026
- Every story page in s/ shows its photo (story_photo in tools/share_pages.py). A crime story without its own photo gets the same file photo the site uses.
- The small script at the top of index.html makes every part of the page share one download of each data file. Keep it first in the head.
- Descriptions for search engines, link previews and manifest.webmanifest say what the site carries now: bands, music news, the show calendar and Crime Watch.

## Coast Guard radio (owner, Dec 22, 2026)
- The Police Scanner has a "Listen: Coast Guard and Marine" button (Broadcastify feed 30659, Ballard Marine: channels 13, 14, 16 and 22A). No public ICE radio feed was found. Links only.
- Law Enforcement Links (owner, Dec 22, 2026): a Crime Watch dropdown of official agency pages as name tiles (end of index.html crime view, styles in crimemap.css). No agency seals or logos.

## Today's ten songs: owner, Dec 22, 2026 ("grab a different set of 10 each days totally randomly. do it for all sites that have the player", "automatic")
- Every day the Ten Song Player opens with ten songs by ten different bands, drawn at random from the date in the site's own time zone, so every visitor sees the same ten. Nobody picks them and there is no scheduled task (player27.js, today()). It never starts by itself: the reader presses Play.
- Build Your Own List (owner, Dec 22, 2026): a button beside Today's Ten and Random Mix. The reader's own ten songs stay in that reader's browser until they clear them; nobody else sees them. Add beside any song goes to that list. Each new day the player opens on the day's ten.
- Clicking a band with a play mark starts its first song at once (bands27.js), and so does the name in Today's Featured Band.
- Build a Random List (owner, Dec 22, 2026: "give them a build instant random daily list option too"; it was Random Mix): one click gives the reader ten random songs of their own, and a fresh random ten each new day until they press Today's Ten or Build Your Own List. Two short how-to lines sit under the buttons (owner: "maybe a quick explanation how").

## No blue, and a photo with every listing (owner, Dec 30, 2026)
- Owner: "its still showing blue when i click on pages" and "i need pics too". Every page is charcoal, black, white and cream. No blue, red, green or gold anywhere; the small Crime Watch police light is the one exception. New CSS uses neutral grays and #F3E9D2 only.
- `mag-site.css` holds the look of every view in index.html. Its layer (`@layer mag`) is declared first, so its `!important` rules win over all the older files: change the look there. `inside27.css` holds the same look for the separate pages (support, standards, /s/, 404, burlesque, bands).
- The name at the top is the magazine's cut-paper lettering (`img/gdr-name.webp`, two lines on phones: `img/gdr-name-2.webp`). It links to the magazine.
- Photos in the Calendar, Music, Explore and search lists come from `mag-photos.js` and `data/list-photos.json`: licensed photos of that exact artist, venue or place, with credit and license, shown in black and white. Add a photo as a line in `tools/list_photos.py`, then run `python3 tools/list_photos.py` from the repository root. Never use a stand-in person, a generated picture or a photo with no license. A listing with no photo gets the plain panel with the venue's name.
- Ways back: branches `backup/before-no-blue-2026-12-30` and `backup/before-photos-2026-12-30`.

## No reading times (owner, Dec 30, 2026)
- Owner: "get rid of the number og monutes it takes to read things". No "min read", reading time or word count shown to readers anywhere: lists, search, story pages, the magazine, All Stories, print. Dates stay. Never add one back.
