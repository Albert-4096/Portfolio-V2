# Next version of alberyt.xyz

Agreed by Codex Astra and Claude on 2027-01-01 and 02 (five rounds: two on the idea, one build, one review, one verdict). Albert approved the home page and it went live on 2 January 2027. Lab, Writing and About follow the same idea.

## The idea
Every answer shows its source. That is what Albert's systems do, so the page does it too: a result in the text is joined by a thin line to the exact place in the drawing that proves it.

The memorable moment: "14 March 2023" joined to the marked line on page 47.

## Fixed by Albert
- The two-part A with liquid metal, paper, deep forest green, Geist, system theme, real work on the first screen.
- The hero drawing changes by itself every few seconds.
- A different effect in each section: dots with animated plus signs, rectangular grid, halftone dots, Warp.
- Sections flow into each other. "Something easy on the eye that just looks clean."
- White space, strict type, restrained colour, strict grid. No cards, pills, shadows, rounded bubbles, terrain.

## Decisions
| Topic | Decision |
|---|---|
| Hero | Kept. A line of linked facts closes it. |
| Selected work | Three large close-ups from the same camera as the hero. Right, left, right. One result line and one leader each. |
| Services | Type only. Three statements with hairlines. A rest between the three drawings and the fold. |
| Process | Halftone fold in five columns, three steps in seven. |
| Contact | Warp in near-black and deep green. Purple goes back with one palette and one CSS value. |
| Transitions | One lattice. Plus signs grow into the grid, the grid thins out, halftone dots close into the dark ground. No waves. |
| Consent | Small corner box on desktop, compact strip on phones. Equal choices, same disclosure. |
| Leaders | Desktop: drawn between 100% and 65% of the screen height. Phone: done when the mark is 48 px inside the screen. Hover on the result replays it. No tab stop, because a result is not a control. |
| Scroll | Nothing pinned, nothing locked. Scroll position is the state and runs back. Everything is readable without motion or JavaScript. |

## Lab, Writing, About
| Page | Drawing | What it shows |
|---|---|---|
| Lab | 56 x 42 dots from `x -> (21x + 7) mod m`, with a slider for `m` | The page runs the experiments: the dots, a text with three detectors, a coffee curve, one Block Bloom move. The maths is in `js/specimens.js`. The build and the page both use it. |
| Writing | Six sheets in a stack, one per article | Each sheet is the real layout of that article: headings, paragraphs, lists, tables, images, code. Regenerate them with `scripts/writing.py` after a new post. |
| About | 189 blocks, one per container on the home server | One block rises and its line names it: this page, `portfolio-v2`. Count the containers again before you change the number or the date. |

All inner pages end in the dark ground with the halftone edge. The portrait goes over into the same dots below the face, never on it.

## Values (1440 / 390)
Content 1200 / 350. 12 columns with 24 px gaps. Lattice unit 150 (content / 8).
Type: 76/42, 56/36, 32/24, 20/18, 17/16, 15, 13. Geist 540 for headings, 400 for text, Geist Mono for captions.
Section padding 120 / 72, one shared gap where two sections have the same ground. Halftone band 94 px high, dots 7.2 px apart. Grounds: paper, warm stock (Process only), dark green-black (Contact and footer).

## Facts on the page
Only from the live site: 4.1 million companies, Hidroelectrica 2014 to 2025, 12.34 billion lei in 2023, file 3 page 47 (fictional), 1 PDF to 78 FHIR records with zero validation errors, HackTM 2026 team win, own production servers since 2024, 189 running containers on 2 January 2027.
