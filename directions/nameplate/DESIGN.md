# nameplate

**Main model: cydstumpel.nl.** Taken: thin top bar (name, availability, nav), giant two-line name low on the left with open space above, a strip of work along the bottom edge, one large statement with a lot of air, then flat panels that stack with sticky scroll, each with a huge name, one line and a button.
**Detail model: wattenberger.com.** Taken: the name as a dense wordmark, and a short paragraph with bold key phrases, offset under the name on phones and beside it on wide screens.

**Changed.** Flat orange ground. Wide, heavy, mixed-case type. Square corners. The strip is one unbroken band that shows every project equally. Panels are almost full width and left-aligned, and carry the work itself: team credit, what I did, tools, links and one image. None of the model's doodles, tabs, stickers or pixel type.

**Colour** (assigned by position, then repeats)
- Ground #ff6a2b, ink #1f0b04
- 1 pink #f6bfca / #4f0d25
- 2 wine #570f2a / #ffc9cd
- 3 butter #f5dc8c / #47230a
- 4 sky #aecde6 / #0e2f4d
- 5 leaf #1d5a3c / #d8eec2

**Type.** Anybody variable (wght 100 to 900, wdth 50 to 150) for the name, project names and the statement. Schibsted Grotesk for text, because Anybody's square curves tire the eye at 17px.

**Original touch: the name is elastic.** Both lines fill the same width and every letter has its own wdth value. Point at, drag across or arrow through the letters: that one widens and the others give way. Each letter's width is a spring. The springs are identical and their targets share one total, so the line length holds on every frame. Ink edges, not side bearings, meet the margins.
Project names use the same rule: each line takes the wdth value that makes it fill the panel, and opens from narrow as the panel arrives.

**How it is built.** `metrics.json` holds the font's advance widths and side bearings. `static/fit.js` does the fitting for both the build and the browser, so the resting page is complete without JavaScript.
A panel shows its first image. Without one it shows the `code` lines, and without those the decision, set large. Without links it says what happened to the project.
