# ESL-55 integration handoff

Source: /downloads/esl55/esl55.zip (411,689,169 bytes) -> /downloads/esl55/x/dataset - rebirth/
Licence: CC BY 4.0, ESL-55, Ahmed Metwalli, Arab Academy for Science and Technology, DOI 10.17632/39tbt2jd7r.1
Verified via https://data.mendeley.com/public-api/datasets/39tbt2jd7r

Folders on disk: 56 (parent said 55 - reconcile), takes: 477, codec mpeg4 640x480, ~2.2 s each, 400 MB total

| folder | Arabic | status | takes |
|---|---|---|---|
| 3amel eh | عامل إيه | ok | 6 |
| 3ieb | عيب | ok | 10 |
| 3rabia | عربية | ok | 10 |
| 3waz | عايز | ok | 10 |
| akhoia | أخويا | ok | 7 |
| alam | ألم | ok | 6 |
| bhab | بحب | ok | 9 |
| bkrh | بكره | ok | 6 |
| bsor3a | بسرعة | ok | 11 |
| delwaty | دلوقتي | ok | 11 |
| docktor | دكتور | ok | 6 |
| efrdha | افردها | FLAG | 6 |
| ehtrem nfsk | احترم نفسك | ok | 10 |
| elnhrda | النهاردة | ok | 5 |
| ermy wra dhrk | ارمي ورا ضهرك | ok | 9 |
| fatan | فتان / فتنة | FLAG | 8 |
| fe sark | في سرك | FLAG | 11 |
| flos | فلوس | ok | 7 |
| fokk many | فكماني | FLAG | 10 |
| gomma | جمعة | ok | 6 |
| harmy | حرامي | ok | 6 |
| hba hba | حبة حبة | ok | 8 |
| helw awy | حلو أوي | ok | 12 |
| hta hta | حتة حتة | FLAG | 9 |
| kdab | كداب | ok | 7 |
| khaif | خايف | ok | 6 |
| khaly balk | خلي بالك | ok | 12 |
| khatbty | خطيبتي | ok | 8 |
| kolya | كلية | ok | 8 |
| ktab | كتاب | ok | 7 |
| mafish | مفيش | ok | 13 |
| makar | مكر / مكار | FLAG | 8 |
| manzel | منزل | ok | 8 |
| mash mashy | مش ماشي | ok | 10 |
| mashy | ماشي | ok | 10 |
| meraty | مراتي | ok | 6 |
| mohands | مهندس | ok | 8 |
| moshwash | مشوش | ok | 7 |
| msh 3waz | مش عايز | ok | 12 |
| oda | أوضة | ok | 6 |
| sabhl elkheer | صباح الخير | ok | 6 |
| sabhlala | صباح الفل؟ | FLAG | 15 |
| sadak | صدق / صديق | FLAG | 7 |
| sahby | صاحبي | ok | 11 |
| sbak | سباك | ok | 7 |
| shar3 | شارع | ok | 10 |
| shbak | شباك | ok | 9 |
| t3ban | تعبان | ok | 9 |
| tmam | تمام | ok | 6 |
| whashny | وحشتني | ok | 6 |
| whda whda | وحدة وحدة | ok | 9 |
| y7takr | يحتكر | FLAG | 8 |
| yabky | يبكي | ok | 8 |
| yadhk | يضحك | ok | 10 |
| yallhwy | يا لهوي | ok | 11 |
| yshtm | يشتم | ok | 10 |

## Next steps

1. Reconcile 56 vs 55 folders; check for a stray folder (e.g. a duplicate or a "dataset" README dir).
2. Transcode every take: ffmpeg -i in.mp4 -vf scale=480:-2 -c:v libx264 -crf 30 -an -movflags +faststart out.mp4 (target <120 KB each).
3. Copy to assets/signs/<itemId>-N.mp4 and register in src/data/signs.ts videosFor() as a static require list per item (Metro needs static requires).
4. Keep every take (signer switcher reads videosFor(id).length).
5. Weight off first load: web already emits each asset as a separate file fetched on play; confirm no eager import of the video modules on the dictionary screen.
6. Add ESL-55 attribution next to the father attribution on the sign screen and in LICENSES.md + /licenses screen.
7. Grid cleanup: remove every item without a playable video from SIGN_ITEMS, drop the rights-pending/coming-soon badge path, make the count the true number.
8. Rebuild: npx expo export --platform web --output-dir dist && MAAK_BASE=/maak node scripts/pwa.mjs; cp dist/index.html dist/404.html; _redirects; vercel.json; rezip both /downloads zips.
9. Screenshots of a few new words playing (CDP click test at http://127.0.0.1:8096/maak/dictionary with serve-base.py running).

IMPORTANT: keep the voice.ts string-first asset resolution fix (src/lib/voice.ts:89).

## Transcode status (done so far)
- 466 of 477 takes already transcoded to /tmp/maak/assets/signs55/ (480px h264 crf30, no audio, faststart, 22 MB total).
- Their filenames came out as "-<num>.mp4" because a shell quoting slip dropped the word prefix. No collisions and no data loss: /tmp/maak/signs55_map.json maps every take number to its word folder and source path, so renaming to <word>-<n>.mp4 is a pure rename pass.
- 11 takes failed to transcode; the source dir holds one truncated mp4 (khatbty/khatbty_8602.mp4, "moov atom not found"). Re-check the rest on the next run and skip broken sources.
- Count reconciliation OPEN: 56 folders hold 467 takes, but the archive contains 477 mp4s and there are no loose files at the top level. The 10 extra are somewhere deeper (nested subfolder). Next run: find . -mindepth 3 -type f to locate them before mapping.
