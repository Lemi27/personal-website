# index

A one-page ledger where the reader says how long they have, and every project row says that much.

Main model: benji.org. Taken: name over a hairline, muted label column, "Name, short description" rows
with a right-aligned value, one line rhythm, and on phones name and value on one line with the description under.
Detail: nan.fyi, for larger project rows separated by rules and a plain stack on phones.
Detail: leerob.com, for a small text switch for length, selected option underlined.

Changed: a 1200px ledger (benji is 550), row text at 21px, a 48px name and first sentence, green on pale
green, real section controls instead of a mascot, links and team credit on a second line in each row.
Detail labels (What I did, One decision, Result) use the same left column, so all text starts on one line.

Palette: ink #12352A, ground #E4EBE6, secondary #4B675D, rule #B4C3BB, link underline #8FA59B.
Type: Schibsted Grotesk variable, weights 400 and 500. Three sizes: 48 / 21 / 17 (phone 35 / 18 / 16).
Rhythm: 28px (phone 24px). Gaps are whole or half steps on desktop.

Original touch: "You have 30 seconds / 1 minute / 2½ minutes".
- Shortest: name, one line, team credit, year, links. Next adds what I did. Longest adds the decision,
  result, stack and pictures. More / Less opens one row by itself.
- The labels are computed in page.mjs from the words on the page at 240 words a minute, rounded up. They cover
  the projects section and don't count time spent on pictures. The word count on the right is live.
- Without JS the control is hidden and everything is shown.
