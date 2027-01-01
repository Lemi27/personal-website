# sentence

Main model: hakim.se. Detail sites: rauno.me, ryanmulligan.dev.

Taken
- hakim.se: the introduction is one large serif sentence, top left. An edge-to-edge wall with no gutters starts right under it and runs off the first screen, then a second large sentence, then more wall.
- rauno.me: stepped line indents at large scale, flat shapes, exact square edges.
- ryanmulligan.dev: one small working control beside the work.

Changed
- Plum ground, Besley instead of a condensed serif, captions always visible as part of each tile.
- Columns follow the number of projects (4 in a row for 4, 3 for 3). If a row is short, the last tile turns sideways and fills it.
- No image: the code lines, or the stack, set large on flat berry. No second image: the decision title.
- Second wall: my part in each project, one decision, the stack.

Original touch
- "software" and "data" in the sentence are toggle buttons. Pressing one moves that kind first in both walls, fills the word with amber, turns matching captions amber and leads every caption with the decision (software) or the result (data). Press again for both.
- 340ms FLIP, none with reduced motion. A visible status line doubles as the live region. Without JS the words are plain text.

Palette
- Ground #4A1030, captions #6A1F48 / #58183C, text #FFDDE6
- Active #FFB23E / #FFC266 with #4A1030 text, type tiles #A61E54 / #8C1848
- Alternating by position. Every second image multiplies onto pink so white screenshots stay apart.

Type
- Besley 560, 70px at 1440, 35px at 390. Italic only for the pressable words. Names Besley 600, 24px.
- Captions Schibsted Grotesk 16 to 19px: it reads better small than Besley.
