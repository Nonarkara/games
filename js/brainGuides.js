/**
 * Plain-language learning notes for every room in the Non-Gaming System.
 *
 * These describe the skill used while playing. They do not promise broad IQ,
 * academic, or clinical gains. That distinction is repeated in the UI because
 * near transfer is more defensible than far-transfer marketing claims.
 */

export const BRAIN_GUIDES = {
  'russian-roulette': { label: 'Pass the device, press once', minutes: '1–3 min', practice: 'Choose 2–10 players. Take one turn each. One hidden trigger loses the round. Three triggers per player.', why: 'Each safe press leaves fewer possibilities. This is chance, not a measure of intelligence or a brain-training claim.', tip: 'Screen-only. Choose quiet mode if anyone dislikes surprises.', stack: [] },
  'pirate-barrel': { label: 'One slot makes the pirate pop', minutes: '1–3 min', practice: 'Choose 2–10 players. Pick one unused slot per turn. The player who pops the pirate loses. Three slots per player.', why: 'The losing slot stays fixed. After a safe choice, the chance of losing on the next choice rises. Safe slots do not predict the hidden one.', tip: 'All unused slots have the same odds. Take turns and pass the device.', stack: [] },
  'verbal-fluency': {
    label: 'Name as many as you can', minutes: '1–2 min',
    practice: 'A category appears. Type one word, press ENTER, keep going until the clock stops. Repeats do not count twice.',
    why: 'Retrieval is a separate skill from knowing. You already hold hundreds of animals; the task is getting them OUT under time pressure, which is why people stall at fifteen and then find six more in the last ten seconds. Clinicians use this exact task because that stall is informative.',
    tip: 'Stop hunting alphabetically and travel instead — farm, then jungle, then ocean, then the pet shop. Moving between clusters beats grinding one.',
    stack: ['kahneman', 'plasticity', 'clear']
  },
  'digit-symbol': {
    label: 'Look it up, type it, move', minutes: '1–2 min',
    practice: 'The key stays on screen the entire time. Read the shape, type its digit, next one arrives immediately.',
    why: 'Nothing here is hidden and nothing needs remembering, which is the point: it isolates raw lookup speed. That makes it the most sleep-sensitive score on the floor — it moves with how rested you are far more than with how much you practise.',
    tip: 'Do not try to memorise the key. People who trust the key beat people who race it, because a wrong guess costs more than the glance.',
    stack: ['kahneman', 'plasticity', 'clear']
  },
  'reversi': {
    label: 'Corners are forever', minutes: '6–10 min',
    practice: 'Place a disc so it traps a line of the machine\u2019s between yours. Every disc in that line turns. Most discs when nobody can move wins.',
    why: 'The board can invert twice in three moves, so counting who is ahead in the middle of a game tells you almost nothing. It trains you to evaluate a position by its structure — who owns the corners, who has to move — instead of by the score in front of you.',
    tip: 'Never take a square touching a corner early; it hands the corner over. Having fewer discs at the halfway mark is usually the stronger position.',
    stack: ['kahneman', 'plasticity', 'clear']
  },
  'dots-boxes': {
    label: 'Give a little, get a lot', minutes: '4–7 min',
    practice: 'Draw one line per turn. Complete a box and it is yours and you draw again. When every line is drawn, most boxes wins.',
    why: 'A five-year-old can play it and almost nobody plays it well, because the winning move feels like a mistake: late on you deliberately hand over a short chain so your opponent is forced to open a long one for you. Learning to prefer that is genuine strategic inversion.',
    tip: 'Count the chain before you open it. Two boxes given away to be handed six is a trade you should take every time.',
    stack: ['kahneman', 'plasticity', 'clear']
  },
  'flood-it': {
    label: 'Fill the board from the corner', minutes: '3–5 min',
    practice: 'Pick an ink. The blob in the top-left corner becomes it, and everything already touching that blob joins in. Twenty-two moves to turn the whole board.',
    why: 'The greedy move — whichever ink swallows the most squares this turn — is not the best move, and the board shows you that within about six turns. It is the cleanest demonstration of local optimum versus plan that fits on a phone screen.',
    tip: 'Look for the ink that joins two separate blobs rather than the one that eats most. Width now beats size now.',
    stack: ['kahneman', 'plasticity', 'clear']
  },
  'peg-solitaire': {
    label: 'Thirty-two down to one', minutes: '5–10 min',
    practice: 'Tap a peg, then tap an empty hole two squares away in a straight line. The peg you jumped comes off the board.',
    why: 'Every jump is reversible in your head and irreversible on the board, so the cost of not looking ahead arrives later and unmistakably — you end with four pegs stranded in different corners. It teaches you to feel the shape of a dead end before you walk into it.',
    tip: 'Keep the pegs touching. A peg with no neighbour can never be taken, so every stranded peg is a point you have already lost.',
    stack: ['kahneman', 'plasticity', 'clear']
  },
  'reaction-gate': {
    label: 'Wait, then tap', minutes: '2–3 min',
    practice: 'Do nothing until the box turns orange, then tap it. Tapping too soon is a miss.',
    why: 'Waiting without guessing is a different skill from tapping fast. Daily use makes the wait visible.',
    tip: 'Look at the box, not the clock. Move only after orange, never before.',
    stack: ['kahneman', 'plasticity', 'clear']

  },
  'one-back': {
    label: 'Remember the last square', minutes: '2–3 min',
    practice: 'Watch where the square is. When a new one lights, tap MATCH if it is in the same place as last time.',
    why: 'This is Dual N-Back with one item and one turn of lag — the same update, less load.',
    tip: 'Say “same” or “moved” out loud for the first five trials. Then drop the voice.',
    stack: ['kahneman', 'plasticity', 'clear']

  },
  'oddball': {
    label: 'Tap the rare shape', minutes: '2–3 min',
    practice: 'Let the common square pass. Tap only when the diamond appears.',
    why: 'Most of attention is withholding. Catching a rare event is the part people notice; ignoring the rest is the work.',
    tip: 'Keep a finger ready, but do not bounce. The miss that costs is tapping the square.',
    stack: ['kahneman', 'plasticity', 'clear']

  },
  'backward-span': {
    label: 'Type digits backwards', minutes: '2–4 min',
    practice: 'Watch the numbers. Type them last to first. Each win adds one more digit.',
    why: 'Repeating forward can be a loop in the ear. Reversing forces you to use the workspace.',
    tip: 'Chunk in twos from the end: last pair first, then the pair before that.',
    stack: ['kahneman', 'plasticity', 'clear']

  },
  'nonogram': {
    label: 'Constraint deduction', minutes: '3–6 min',
    practice: 'Cross-check row clues with column clues, mark what must be filled, and rule out cells that cannot fit a run.',
    why: 'Constraint problems become easier when each confirmed fact reduces several possibilities at once.',
    tip: 'Start with the longest clues. Mark impossible cells with × so you do not reconsider them.',
    stack: ['kahneman', 'plasticity', 'clear']

  },
  'nim': {
    label: 'Strategic reasoning', minutes: '2–4 min',
    practice: 'Compare several heaps, predict the reply to each move, and leave a position the opponent cannot repair.',
    why: 'Nim shows how a simple hidden pattern can turn trial and error into a reliable strategy.',
    tip: 'Look for moves that make the heaps balance in pairs. The result screen reveals the exact binary rule.',
    stack: ['kahneman', 'plasticity', 'clear']

  },
  'make-24': {
    label: 'Flexible arithmetic', minutes: '3–6 min',
    practice: 'Recombine the same four numbers in different pairs while tracking operation order and intermediate values.',
    why: 'Arithmetic fluency is more useful when you can rearrange a problem instead of following one memorized route.',
    tip: 'Work backward from 24: try to build 6×4, 8×3, 12×2, or 25−1.',
    stack: ['kahneman', 'plasticity', 'clear']

  },
  'asteroids': {
    label: 'Spatial control under momentum', minutes: '3–6 min',
    practice: 'Steer a body that keeps its velocity, so every correction has to be planned one beat before it is needed.',
    why: 'Tracking your own drift while aiming at moving targets loads visual attention and motor prediction at the same time.',
    tip: 'Thrust in short taps. Long burns feel powerful and leave you unable to stop.',
    stack: ['kahneman', 'neuroplasticity']
  },
  'frogger': {
    label: 'Timing and gap judgement', minutes: '3–5 min',
    practice: 'Read several moving lanes at once and commit to a gap before it opens.',
    why: 'Judging whether a gap will still be there when you arrive is prediction, not reaction — a different skill from raw speed.',
    tip: 'Move on the rhythm of the traffic rather than waiting for a gap to look safe.',
    stack: ['kahneman']
  },
  'connect-four': {
    label: 'Adversarial planning', minutes: '4–8 min',
    practice: 'Plan a threat while reading an opponent that is planning against you five moves ahead.',
    why: 'Playing against a search tree forces you to think in forced sequences instead of hopeful moves.',
    tip: 'Take the centre column early; it sits in more winning lines than any other square.',
    stack: ['kahneman', 'werbach']
  },
  'solitaire': {
    label: 'Sequencing and patience', minutes: '6–12 min',
    practice: 'Order a partly hidden deck by holding several possible move chains in mind before committing to one.',
    why: 'The cost of a move is only visible a few plies later, which trains you to look before taking the obvious card.',
    tip: 'Uncover face-down cards before tidying the tableau. Information beats neatness.',
    stack: ['kahneman', 'clear']
  },
  'word-guess': {
    label: 'Guess the word', minutes: '3–6 min',
    practice: 'Guess a five-letter word. Green is the right place. Orange is in the word, wrong place.',
    why: 'Each guess is an experiment; the skill is choosing the one that eliminates the most possibilities, not the one most likely to be right.',
    tip: 'Spend guess one on coverage — three vowels and two common consonants — before trying to win.',
    stack: ['kahneman']
  },
  'mate-in-one': {
    label: 'Tactical pattern recognition', minutes: '4–7 min',
    practice: 'Recognise named mating shapes rather than calculating every legal move.',
    why: 'Expertise in chess is largely stored patterns; seeing a shape once makes it findable on a real board later.',
    tip: 'Look at the king\u2019s escape squares first. The mate is usually the move that removes the last one.',
    stack: ['neuroplasticity', 'kahneman']
  },
  'chess': {
    label: 'Search under branching complexity', minutes: '15–45 min',
    practice: 'Play a full game against the engine, then review the moves that surprised you.',
    why: 'Chess is the canonical bounded-rationality task: every decision is one move in a tree so deep no human can fully evaluate it. The skill is pruning.',
    tip: 'Ask after every move: what does my opponent want, and what stops them? A plan in plain words beats a calculation in your head.',
    stack: ['kahneman', 'neuroplasticity']
  },
  'checkers': {
    label: 'Mandatory tactical sequencing', minutes: '10–25 min',
    practice: 'Force captures to expose the king, and remember you can move multi-jumps as a single turn.',
    why: 'Draughts has been fully solved by computer (Chinook, 2007) — the game tree is finite enough that perfect play is known. The lesson is that "solvable" is not the same as "obvious".',
    tip: 'Before any non-capture move, scan the board for any capture. If one exists, you must take it, and you must take the longest one.',
    stack: ['clear', 'kahneman']
  },
  'spider-solitaire': {
    label: 'Plan several moves ahead in a sortable queue', minutes: '20–60 min',
    practice: 'Build K→A runs before exposing cards you will need later.',
    why: 'Spider is a constraint-satisfaction problem dressed as a card game. The moves you make now restrict the moves available later — exactly what working memory handles badly and pattern recognition handles well.',
    tip: 'Never break an in-progress run to chase a one-card gain. The completed run moves itself to the foundation and frees a whole column.',
    stack: ['clear', 'neuroplasticity']
  },
  'go': {
    label: 'Read shape, weight, and timing', minutes: '20–90 min',
    practice: 'After every move, count your liberties, then your opponent\u2019s. A group with one liberty is dying.',
    why: 'Go is the deepest bounded-rationality task we ship. The branching factor is wider than chess, and the evaluation function is positional, not just material. The skill is reading shape at a glance.',
    tip: 'Corners first, then sides, then centre. An empty corner is worth more than a centre stone; an enemy corner is worth attacking before they settle. When the borders are settled, pass. White passes back if it is ahead, and your second pass always ends the game.',
    stack: ['kahneman', 'neuroplasticity', 'clear']
  },
  'ear-trainer': {
    label: 'Name the gap between two notes', minutes: '4–6 min',
    practice: 'Hear two notes, then tap the interval name. The second note is always higher.',
    why: 'Relative pitch is one of the clearest cases of adult trainability, unlike absolute pitch which mostly is not.',
    tip: 'Anchor each interval to a song you already know; naming beats guessing.',
    stack: ['neuroplasticity', 'clear']
  },
  'morse-code': {
    label: 'Auditory pattern decoding', minutes: '4–6 min',
    practice: 'Hear a rhythm as a single unit instead of counting the marks inside it.',
    why: 'Chunking a stream of signals into one perceived shape is the same mechanism behind fluent reading.',
    tip: 'Do not count dots. Learn each letter as a sound-shape — that is why operators could copy at speed.',
    stack: ['neuroplasticity', 'clear']
  },
  'chimp-test': {
    label: 'Masked visuospatial recall', minutes: '3–5 min',
    practice: 'Snapshot the positions of numbered cells, then reproduce the sequence after the digits are masked.',
    why: 'Eidetic-style rapid encoding is the one memory task where a chimpanzee reliably beats adult humans — a hard ceiling worth feeling personally.',
    tip: 'Take the whole grid in as one picture before touching 1. Reading the digits one by one is already too slow.',
    stack: ['neuroplasticity', 'werbach']
  },
  'calibration': {
    label: 'Trap the number', minutes: '4–6 min',
    practice: 'Type a low guess and a high guess. You want the true number to sit between them.',
    why: 'The gap between stated confidence and actual accuracy is the most reproducible bias in judgment research — and the most expensive one in real decisions.',
    tip: 'If a range feels comfortable, it is too narrow. The skill being trained is deliberate vagueness.',
    stack: ['kahneman', 'thaler']
  },
  'monty-hall': {
    label: 'Probability intuition', minutes: '4–6 min',
    practice: 'Play the stay-or-switch dilemma repeatedly while running tallies show which policy actually wins.',
    why: 'System 1 insists the two closed doors are 50/50; the tallies demonstrate otherwise. Feeling your intuition lose to arithmetic is the lesson.',
    tip: 'Commit to one policy for five rounds at a time — the sample makes the 2/3 visible.',
    stack: ['kahneman']
  },
  'posner-cueing': {
    label: 'Watch the flash, tap the dot', minutes: '3–4 min',
    practice: 'Keep your eyes on the centre. Watch the flash, then tap when the dot appears. Some flashes lie.',
    why: 'Attention and eye position are separable: you can attend to a place you are not looking at, and re-orienting from a wrong guess takes measurable time.',
    tip: 'Keep your eyes locked on the centre cross. If you catch yourself looking at the box, the effect disappears.',
    stack: ['kahneman']
  },
  'change-blindness': {
    label: 'Change detection', minutes: '3–5 min',
    practice: 'Compare two alternating scenes across a blank gap that erases the motion signal a change normally produces.',
    why: 'Without a motion cue, seeing a change requires attending to the right object first — which is why large changes in plain sight can go unnoticed.',
    tip: 'Scan region by region instead of staring at the whole grid; the change only pops once attention lands on it.',
    stack: ['kahneman', 'neuroplasticity']
  },
  'operation-span': {
    label: 'Sums, then letters', minutes: '4–6 min',
    practice: 'Check each sum, remember the letter that follows, then type the letters in order at the end.',
    why: 'Storage plus processing is closer to real cognitive load than storage alone, which is why complex span predicts comprehension better than simple span.',
    tip: 'Answer the equations honestly. Neglecting them to protect the letters is the exact failure this task is built to detect.',
    stack: ['kahneman', 'neuroplasticity']
  },
  'dual-n-back': {
    label: 'Match two turns ago', minutes: '4–6 min',
    practice: 'Watch the lit square and the letter. Tap SQUARE MATCHED or LETTER MATCHED if either is the same as two turns ago.',
    why: 'Working memory is the small mental workspace used to hold and update information during a task.',
    tip: 'Accuracy first. Add speed only when two-back feels stable.',
    stack: ['kahneman', 'plasticity', 'clear']

  },
  'digit-span': {
    label: 'Repeat the numbers', minutes: '3–5 min',
    practice: 'Watch the numbers, then type them back in the same order. Each win adds one digit.',
    why: 'The task makes memory load visible: one more digit can be the difference between holding and losing the sequence.',
    tip: 'Group digits into chunks, then notice when chunking stops helping.',
    stack: ['kahneman', 'plasticity', 'clear']

  },
  'stroop-match': {
    label: 'Tap the ink, not the word', minutes: '2–4 min',
    practice: 'Tap the colour of the ink. Ignore the word it spells.',
    why: 'Inhibition helps keep an irrelevant but tempting response from taking over the action you intended.',
    tip: 'Pause for one beat when the word and ink disagree.',
    stack: ['kahneman', 'plasticity', 'clear']

  },
  'stroop-match-pro': {
    label: 'White buttons, same rule', minutes: '2–4 min',
    practice: 'Tap the ink colour. Every answer is white, so the buttons cannot hint.',
    why: 'Without a colour-matched key, you have to hold the ink name in mind and pick it from words alone.',
    tip: 'Say the ink colour out loud before you tap. Do not look for a matching hue.',
    stack: ['kahneman', 'plasticity', 'clear']

  },
  'color-march-pro': {
    label: 'Reading under interference', minutes: '1–2 min',
    practice: 'Tap the word that spells the same letters as the target. Ignore every colour.',
    why: 'You practise sticking to one rule while the ink offers a distracting cue. This is a spelling task under distraction, not a reading or attention diagnosis.',
    tip: 'Read the target once, then scan the answer letters. Treat every colour as noise.',
    stack: ['kahneman', 'plasticity', 'clear']

  },
  'go-nogo': {
    label: 'Tap GO, skip NOGO', minutes: '2–3 min',
    practice: 'Tap when the box says GO. Stay still when it says NOGO.',
    why: 'Good control is not only reacting quickly. It is also stopping a prepared action at the right moment.',
    tip: 'Treat false starts as the main error, not slow correct presses.',
    stack: ['kahneman', 'plasticity', 'clear']

  },
  'simon-seq': {
    label: 'Repeat the pads', minutes: '3–5 min',
    practice: 'Watch the pads light up, then tap them back in the same order.',
    why: 'Order matters in instructions, music, language, and multi-step routines.',
    tip: 'Name or rhythmically group each color instead of memorizing isolated flashes.',
    stack: ['kahneman', 'plasticity', 'clear']

  },
  'schulte-table': {
    label: 'Find 1 to 25', minutes: '2–4 min',
    practice: 'Tap 1 to 25 in order. Keep your eyes near the middle of the grid.',
    why: 'A systematic search strategy reduces missed targets and repeated checking.',
    tip: 'Keep your eyes near the middle. Let the edges of the grid come to you.',
    stack: ['kahneman', 'plasticity', 'clear']

  },
  'visual-search': {
    label: 'Selective attention', minutes: '2–4 min',
    practice: 'Separate one target from increasingly similar distractors.',
    why: 'Selective attention prioritizes task-relevant detail when the visual field is noisy.',
    tip: 'Search by rows or quadrants. A plan beats frantic eye movement.',
    stack: ['kahneman', 'plasticity', 'clear']

  },
  'corsi-blocks': {
    label: 'Repeat the path', minutes: '3–5 min',
    practice: 'Watch the boxes light up, then tap them in the same order.',
    why: 'Spatial working memory is a different channel from digit span — useful for maps, diagrams, and layouts.',
    tip: 'Trace the path with your eyes once before the lights finish.',
    stack: ['kahneman', 'plasticity', 'clear']

  },
  'memory-palace': {
    label: 'Method of loci', minutes: '4–7 min',
    practice: 'Bind each object to a fixed place in a known route, then retrieve by walking the route again.',
    why: 'Spatial scaffolding turns a bare list into a path you can re-enter — the classic mnemonic palace.',
    tip: 'Make the image weird. A key melting on the stove sticks harder than a key sitting politely.',
    stack: ['kahneman', 'plasticity', 'clear']

  },
  'flanker': {
    label: 'Middle arrow only', minutes: '2–4 min',
    practice: 'Tap LEFT or RIGHT for the middle arrow. Ignore the arrows beside it.',
    why: 'The hard rounds are when the side arrows point the other way. That pull is the skill.',
    tip: 'Look at the middle. Do not scan the sides.',
    stack: ['kahneman', 'plasticity', 'clear']

  },
  'aim-trainer': {
    label: 'Aim — tap the orange targets', minutes: '1–3 min',
    practice: 'Tap as many orange targets as you can in 30 seconds. Empty clicks cost points.',
    why: 'Repeated aiming gives immediate feedback about speed–accuracy trade-offs.',
    tip: 'Move smoothly to the target center. Overshooting wastes more time than a measured approach.',
    stack: ['kahneman', 'plasticity', 'clear']

  },
  'sudoku': {
    label: 'Constraint satisfaction under a clock', minutes: '8–30 min',
    practice: 'Pick a difficulty, then solve a fresh 9×9 board. Every digit 1–9 appears exactly once per row, column, and 3×3 box.',
    why: 'A Sudoku generator is a real constraint-satisfaction problem: the published boards can all be solved by pure logic, never guessing. That is what you are training — the difference between "I see it" and "I tried everything".',
    tip: 'Scan rows AND columns for the same digit, not just the one that is closest. Hidden singles are most often found in the column that is almost full, not the empty one.',
    stack: ['clear', 'kahneman']
  },
  'sudoku-sprint': {
    label: 'Constraint satisfaction', minutes: '3–6 min',
    practice: 'Place digits that satisfy every row, column, and box rule without contradiction.',
    why: 'The board rewards elimination over guessing — a compact model of logical planning.',
    tip: 'Fill forced cells first. Never invent a digit that two clues do not require.',
    stack: ['kahneman', 'plasticity', 'clear']

  },
  'fifteen-puzzle': {
    label: 'Spatial planning', minutes: '2–5 min',
    practice: 'Reorder a disrupted grid by sliding tiles through a single empty cell.',
    why: 'Each move changes the whole path — the board punishes local fixes that break the global order.',
    tip: 'Solve row by row. Protect finished rows; do not reopen them for a cheap swap.',
    stack: ['kahneman', 'plasticity', 'clear']

  },
  'mental-math': {
    label: 'Arithmetic fluency', minutes: '2–4 min',
    practice: 'Retrieve number facts and choose efficient operations without writing every intermediate step.',
    why: 'Fluent basics leave more working memory available for the structure of a harder problem.',
    tip: 'Break awkward numbers into tens and ones before calculating.',
    stack: ['kahneman', 'plasticity', 'clear']

  },
  'mental-math-pro': {
    label: 'Verbal arithmetic', minutes: '2–4 min',
    practice: 'Parse the spelled-out number first, then do the math. "twenty-one minus sixteen" has to round-trip through language before arithmetic can touch it.',
    why: 'Forcing the read-then-calculate hop costs a beat each time, and that beat is what the drill trains against — once "forty-seven" stops needing a second pass, the math behind it speeds up too.',
    tip: 'Read the whole question once for shape ("minus"), then back for the numbers. Don\'t try to translate as you read.',
    stack: ['kahneman', 'plasticity', 'clear']
  },
  'mental-math-thai': {
    label: 'Dual-script arithmetic', minutes: '2–4 min',
    practice: 'Read ๐–๙ and 0–9 in the same problem. Same nine values, two scripts — your brain has to know that before the arithmetic can start.',
    why: 'Bilingual numeracy is a separate fluency from arithmetic. Thai schoolchildren reading ๒๓ + 16 already have the script mapping internalised; English-first readers have to learn it on the page.',
    tip: 'Anchor one script: read everything as Arabic first, then convert the Thai digits. Reverse it if that\'s faster for you.',
    stack: ['kahneman', 'plasticity', 'clear']
  },
  'type-rush': {
    label: 'Motor fluency', minutes: '2–4 min',
    practice: 'Coordinate visual word recognition with accurate, increasingly automatic finger sequences.',
    why: 'When keystrokes become automatic, attention can stay on composing the thought.',
    tip: 'Accuracy is the route to speed. Correct the weak keys instead of chasing raw WPM.',
    stack: ['kahneman', 'plasticity', 'clear']

  },
  'reflex-matrix': {
    label: 'Reaction control', minutes: '2–3 min',
    practice: 'Detect a brief signal, select its location, and execute a controlled response.',
    why: 'The score exposes the balance between quick detection and precise movement.',
    tip: 'Keep your pointer near the center so every target is within a similar reach.',
    stack: ['kahneman', 'plasticity', 'clear']

  },
  'cyber-tetris': {
    label: 'Mental rotation', minutes: '5–10 min',
    practice: 'Rotate shapes mentally, compare possible placements, and plan around future constraints.',
    why: 'Spatial reasoning depends on imagining how parts fit before physically moving them.',
    tip: 'Look at the next piece before locking the current one.',
    stack: ['werbach', 'thaler', 'clear']

  },
  'cyber-pacman': {
    label: 'Route planning', minutes: '4–8 min',
    practice: 'Track moving threats, update safe routes, and switch plans when the maze state changes.',
    why: 'Dynamic planning combines attention, prediction, and fast course correction.',
    tip: 'Plan to the next intersection, not only to the next dot.',
    stack: ['werbach', 'thaler', 'clear']

  },
  'cyber-snake': {
    label: 'Prospective planning', minutes: '3–6 min',
    practice: 'Commit to a movement path while protecting the space your longer future self will need.',
    why: 'The mechanic rewards thinking one or two consequences beyond the immediate reward.',
    tip: 'Preserve open lanes. The shortest route to food is not always the safest.',
    stack: ['werbach', 'thaler', 'clear']

  },
  'space-defender': {
    label: 'Visual tracking', minutes: '3–6 min',
    practice: 'Track several moving objects, predict trajectories, and time a response.',
    why: 'Fast arcade play makes attention allocation and prediction visible through immediate misses and hits.',
    tip: 'Aim where the target will be, not where it is.',
    stack: ['werbach', 'thaler', 'clear']

  },
  'flappy-bird': {
    label: 'Timing calibration', minutes: '1–4 min',
    practice: 'Estimate momentum and make small corrections instead of overreacting.',
    why: 'The narrow control loop teaches how delayed physical effects follow a brief input.',
    tip: 'Use a steady rhythm and correct early with small taps.',
    stack: ['werbach', 'thaler', 'clear']

  },
  'minesweeper': {
    label: 'Deductive reasoning', minutes: '4–10 min',
    practice: 'Combine local numerical clues to rule possibilities in or out.',
    why: 'Deduction turns several incomplete facts into one justified next move.',
    tip: 'Separate certain moves from guesses. Flag only what the clues force.',
    stack: ['kahneman', 'plasticity', 'clear']

  },
  'slide-2048': {
    label: 'Constraint planning', minutes: '4–8 min',
    practice: 'Preserve maneuvering room while arranging a sequence of future merges.',
    why: 'The board rewards delayed gratification: a smaller move now can protect a larger plan later.',
    tip: 'Keep the largest tile in one corner and avoid filling every lane.',
    stack: ['werbach', 'thaler', 'clear']

  },
  'cyber-blackjack': {
    label: 'Risk estimation', minutes: '4–8 min',
    practice: 'Compare an uncertain payoff with the cost of drawing one more card.',
    why: 'The game is a compact lesson in probability, expected outcomes, and stopping decisions—not a gambling strategy course.',
    tip: 'Explain your hit-or-stand reason before revealing the next card.',
    stack: ['werbach', 'thaler', 'clear']

  },
  'trivia-master': {
    label: 'Retrieval practice', minutes: '4–7 min',
    practice: 'Pull stored facts from memory instead of merely recognizing them during rereading.',
    why: 'Trying to retrieve an answer exposes what is available now and what needs another pass.',
    tip: 'After a miss, say the correct answer once in a full sentence.',
    stack: ['werbach', 'thaler', 'clear']

  },
  'pattern-breaker': {
    label: 'Hypothesis testing', minutes: '4–7 min',
    practice: 'Use partial feedback to eliminate paths and choose the next informative guess.',
    why: 'Good deduction updates a model after every result instead of repeating a hunch.',
    tip: 'Change one part of a promising guess so the next clue tells you more.',
    stack: ['werbach', 'thaler', 'clear']

  },
  'rom-loader': {
    label: 'Digital literacy', minutes: '2–4 min',
    practice: 'Inspect file headers and distinguish metadata from executable game content.',
    why: 'Understanding formats makes old media less mysterious and encourages safer handling of local files.',
    tip: 'Use only backups you own. Compare the extension with the detected header.',
    stack: ['werbach', 'thaler', 'clear']

  },
  'ai-sandbox': {
    label: 'Systems thinking', minutes: '5–10 min',
    practice: 'Change a part, play the result, then change it again.',
    why: 'Designing a small game turns vague intentions into testable rules and feedback loops.',
    tip: 'Change one thing at a time so you know what made the difference.',
    stack: ['werbach', 'thaler', 'clear']

  },
  'arcade-breakout': {
    label: 'Prediction and control', minutes: '3–7 min',
    practice: 'Predict rebound angles while moving the paddle to a future interception point.',
    why: 'Breakout couples visual tracking with timed motor correction and strategic target selection.',
    tip: 'Hit the ball away from the paddle center to control its exit angle.',
    stack: ['werbach', 'thaler', 'clear']

  },
  'arcade-pong': {
    label: 'Anticipation', minutes: '3–6 min',
    practice: 'Read velocity, forecast the intercept, and correct your paddle before the ball arrives.',
    why: 'Pong strips visuomotor prediction down to one moving object and one decisive response.',
    tip: 'Watch the ball after contact. Start moving before it crosses mid-court.',
    stack: ['werbach', 'thaler', 'clear']

  },
  'number-chain': {
    label: 'Pattern reasoning', minutes: '3–5 min',
    practice: 'Compare changes between terms and test a candidate rule against the whole sequence.',
    why: 'Pattern reasoning is stronger when the rule explains every step, not only the last pair.',
    tip: 'Check differences first, then ratios, then alternating rules.',
    stack: ['kahneman', 'plasticity', 'clear']

  },
  'tower-hanoi': {
    label: 'Recursive planning', minutes: '4–8 min',
    practice: 'Break one large goal into repeated smaller goals while respecting a fixed constraint.',
    why: 'The puzzle makes hierarchical planning concrete: solve the smaller tower to move the larger disk.',
    tip: 'Before each move, name which disk you are trying to free.',
    stack: ['kahneman', 'plasticity', 'clear']

  },
  'anagram-scramble': {
    label: 'Orthographic flexibility', minutes: '3–5 min',
    practice: 'Recombine letter positions while testing familiar spelling patterns.',
    why: 'Flexible word-form search supports spelling awareness and vocabulary retrieval.',
    tip: 'Find common endings and consonant pairs before guessing whole words.',
    stack: ['kahneman', 'plasticity', 'clear']

  },
  'word-builder': {
    label: 'Vocabulary retrieval', minutes: '3–6 min',
    practice: 'Search known word patterns under a letter constraint and a clock.',
    why: 'Generating words requires active retrieval rather than passive recognition.',
    tip: 'Build short words first, then reuse their letter clusters inside longer ones.',
    stack: ['kahneman', 'plasticity', 'clear']

  },
  'periodic-quest': {
    label: 'Symbol recall', minutes: '3–5 min',
    practice: 'Retrieve the stable mapping between element names and chemical symbols.',
    why: 'Fast access to notation reduces friction when later chemistry problems become more complex.',
    tip: 'For a miss, connect the symbol to the element’s Latin or historical name when relevant.',
    stack: ['kahneman', 'plasticity', 'clear']

  },
  'capital-quiz': {
    label: 'Geographic recall', minutes: '3–5 min',
    practice: 'Retrieve place-name pairs and strengthen the cue between a country and its capital.',
    why: 'Repeated recall builds a more usable mental map than repeated rereading alone.',
    tip: 'Attach each capital to a region, river, coast, or neighboring country.',
    stack: ['kahneman', 'plasticity', 'clear']

  },
  'math-safari': {
    label: 'Number fluency', minutes: '3–6 min',
    practice: 'Solve short arithmetic problems with immediate corrective feedback.',
    why: 'Automatic basic facts free attention for later multi-step reasoning.',
    tip: 'Say the operation aloud before entering the answer.',
    stack: ['kahneman', 'plasticity', 'clear']

  },
  'memory-match': {
    label: 'Location memory', minutes: '3–6 min',
    practice: 'Encode what appeared and where, then update that map after each turn.',
    why: 'The game rewards deliberate encoding more than random flipping.',
    tip: 'Name each card and its rough position when it appears.',
    stack: ['kahneman', 'plasticity', 'clear']

  },
  'word-search': {
    label: 'Visual word recognition', minutes: '4–7 min',
    practice: 'Scan letter fields for familiar sequences in several orientations.',
    why: 'The task combines systematic visual search with rapid recognition of spelling patterns.',
    tip: 'Search for the rarest letter in the target word first.',
    stack: ['kahneman', 'plasticity', 'clear']

  },
  'non-trivial': {
    label: 'Elaborative recall', minutes: '5–10 min',
    practice: 'Retrieve facts from themed stories and connect answers to books, places, and lived context.',
    why: 'Rich cues make memory more meaningful than isolated fact drilling.',
    tip: 'Explain why the answer fits the theme, even after choosing correctly.',
    stack: ['thaler', 'werbach', 'clear']

  },
  'blow-cartridge': {
    label: 'Social retrieval', minutes: '10–30 min',
    practice: 'Use cultural cues to retrieve shared memories, then explain them to other players.',
    why: 'Conversation adds context, disagreement, and stories that a solitary quiz cannot.',
    tip: 'Let each answer trigger one memory before moving to the next card.',
    stack: ['thaler', 'werbach', 'clear']

  },
  'about-dr-non': {
    label: 'Critical play', minutes: '3 min read',
    practice: 'Examine what games can train, what evidence supports, and where the claims should stop.',
    why: 'Knowing the limit of a claim is part of learning from it.',
    tip: 'Choose a game for the skill it uses now, not for a promise of becoming smarter at everything.',
    stack: ['kahneman', 'werbach', 'thaler', 'plasticity', 'clear']
  },
  'trail-making': {
    label: 'Task switching', minutes: '2–4 min',
    practice: 'Connect numbered dots in order (Part A), then alternate numbers and letters (Part B). Errors reset the trail to that point so they cost real time.',
    why: 'Part B is the classic task-switching paradigm — two response sets interleaved, the cost is the switch.',
    tip: 'Lift the pen between dots. A smooth run on Part A is the warm-up; Part B is where the test lives.',
    stack: ['kahneman', 'plasticity', 'clear']
  },
  'mental-rotation': {
    label: 'Spatial rotation', minutes: '3–5 min',
    practice: 'Two shapes side by side. Decide if the right one is the left one rotated, or mirrored.',
    why: 'Mental rotation is one of the cleanest measures of spatial transformation. Reaction time scales with the angle of rotation.',
    tip: 'Lock onto one cell of the shape and rotate just that. The rest follows.',
    stack: ['kahneman', 'plasticity', 'clear']
  },
  'iowa-gambling': {
    label: 'Risk learning under uncertainty', minutes: '5–8 min',
    practice: '40 draws from 4 decks. Two decks pay a small amount reliably; two decks pay a large amount but punish hard. Learn which.',
    why: 'Bechara’s task is the canonical demonstration of somatic-marker learning — the body decides before the mind.',
    tip: 'Track not just the wins but the losses. A win is information; a loss is more information.',
    stack: ['kahneman', 'thaler', 'plasticity', 'clear']
  },
  'kings-cup': {
    label: 'Party card prompts', minutes: '5–15 min',
    practice: 'Draw a card from a 52-card deck. Each rank has a rule — waterfall, mate, rhyme, question master, king’s cup. Apply the rule at the table.',
    why: 'The web side just removes the printed card deck and the lookup. The game is the social play, not the screen.',
    tip: 'Keep the rules for the WHOLE round, not just the moment. Rhyme and categories only work if everyone remembers.',
    stack: ['werbach', 'thaler', 'clear']
  },
  'heads-up': {
    label: 'Shared attention under a clock', minutes: '5–15 min per round',
    practice: 'Pick a category, hold the phone facing the room, name the word out loud before the 60s timer ends.',
    why: 'Heads Up! is a working demo of shared attention: half the room produces descriptions, half maps them to a target. The skill is calibrating how much information to give without giving it away.',
    tip: 'Ban one-word clues. Force the cluer to use a comparison or a category; the score jumps on the next round.',
    stack: ['clear', 'kahneman']
  },
  'never-have-i': {
    label: 'Confession prompts', minutes: '5–10 min',
    practice: 'Read a statement. If you have done it, put a finger down. Last player with a finger up wins.',
    why: 'The prompts are the game. The screen removes the awkward silence of trying to remember one.',
    tip: 'Lean into the confessions. The good ones are the ones you almost did, not the ones you definitely did.',
    stack: ['thaler', 'clear']
  },
  'most-likely': {
    label: 'Group-vote prompts', minutes: '5–10 min',
    practice: 'Read a prompt. Everyone points at the person who best fits. Most fingers pointed drinks.',
    why: 'The reveal is the game. The screen makes the prompt visible to everyone at once.',
    tip: 'Read the prompt out loud, then count to three. Hesitation ruins the joke.',
    stack: ['thaler', 'clear']
  },
  'cog-reflection': {
    label: 'The first guess is usually wrong', minutes: '3–5 min',
    practice: 'Solve three short questions. The first answer that pops up is usually wrong. Pause, then tap.',
    why: 'CRT measures whether you override an intuitive wrong answer with reflection. Three out of three is rare; one out of three is normal.',
    tip: 'Read the question twice. If the first answer felt too easy, the second read usually surfaces the catch.',
    stack: ['kahneman', 'thaler', 'clear']
  },
  'raven-matrices': {
    label: 'Fluid reasoning (gF)', minutes: '4–6 min',
    practice: 'A 3x3 pattern grid with one cell missing. The pattern is one of: count progression, rotation, or color shift. Pick the option that completes the rule.',
    why: 'Raven\'s matrices are the canonical test of fluid intelligence — reasoning on novel patterns without learned content.',
    tip: 'Look at the relationship BETWEEN cells in a row, not just within a cell. The rule is usually a consistent transformation left-to-right.',
    stack: ['plasticity', 'kahneman', 'clear']
  },
  'gentle-practice': {
    label: 'After a stroke', minutes: '1–8 min',
    practice: 'React to a light, look to both sides, read a word, name a picture and remember a few.',
    why: 'Short, calm practice with everyday skills. Doctors do not yet know how much it helps recovery.',
    tip: 'Ask your doctor or therapist what suits you. To compare results, use the same hand each time.',
    stack: ['neuroplasticity', 'clear']

  },
  'sternberg': {
    label: 'Was this letter in the list?', minutes: '3–5 min',
    practice: 'Remember a few letters. Then tap YES or NO if a new letter was in that list.',
    why: 'Sternberg\'s 1966 paradigm is the foundation of the serial memory-scan model — reaction time scales with set size in a predictable way.',
    tip: 'Hold the set as a small chunk, not five separate items. The probe is a single yes/no, not a serial scan.',
    stack: ['kahneman', 'plasticity', 'clear']
  },
  'number-sense': {
    label: 'More dots, no counting', minutes: '1 min',
    practice: 'Tap the side with more dots. Glance — do not count.',
    why: 'Halberda\'s work shows that "number sense" — the ability to estimate quantities without counting — is a stable cognitive trait that predicts math achievement.',
    tip: 'Trust your first glance. Counting destroys the intuition that the ANS is testing.',
    stack: ['plasticity', 'kahneman', 'clear']
  },
  'wcst': {
    label: 'Notice when the rule changes', minutes: '4–6 min',
    practice: 'Sort 24 cards. The rule changes after five correct in a row, if another card remains.',
    why: 'This adaptation of Berg\'s card sorting task lets you practise dropping a rule when the feedback no longer fits it.',
    tip: 'If a pile stops working, try matching a different feature: colour, shape, or number.',
    stack: ['kahneman', 'plasticity', 'clear']
  },
  'tower-london': {
    label: 'Planning', minutes: '4–6 min',
    practice: 'Three colored balls move between pegs that hold three, two, and one ball. Match the target in as few moves as possible.',
    why: 'Shallice\'s ToL measures planning — the ability to look ahead and form a sequence of moves before acting.',
    tip: 'Work backward from the target. Figure out the LAST move, then the second-to-last, then the first.',
    stack: ['kahneman', 'plasticity', 'clear']
  },
  'stop-signal': {
    label: 'Start, then freeze', minutes: '2–3 min',
    practice: 'Start tapping LEFT or RIGHT, then freeze if STOP appears.',
    why: 'Unlike Go / No-Go, the stop cue arrives after the action process has begun. The adaptive delay makes the race between acting and stopping visible.',
    tip: 'Do not wait for STOP on every trial. Respond normally to the arrows; the staircase only works when the go response is genuine.',
    paper: 'Logan 1984',
    stack: ['kahneman', 'plasticity', 'clear']
  },
  'warehouse-push': {
    label: 'Irreversible spatial planning', minutes: '3–6 min',
    practice: 'Plan routes for both the worker and each crate while avoiding corners from which a crate can never be pulled back.',
    why: 'A move can be legal now but destroy every future solution. That makes the puzzle a compact lesson in consequences and deadlock detection.',
    tip: 'Before pushing, inspect the square beyond the crate. Keep crates away from non-goal corners.',
    stack: ['kahneman', 'plasticity', 'clear']
  },
  'lights-out': {
    label: 'Parity reasoning', minutes: '2–5 min',
    practice: 'Track how each press flips a cross of cells, using the fact that pressing the same cell twice cancels itself.',
    why: 'The puzzle turns binary state, parity, and reversible operations into immediate visual feedback.',
    tip: 'Work row by row. Once a row is settled, press beneath its remaining lights instead of reopening it at random.',
    stack: ['kahneman', 'plasticity', 'clear']
  },
  'mind-eyes': {
    label: 'Social-inference vocabulary', minutes: '3–5 min',
    practice: 'Look at a schematic gaze cue and distinguish closely related emotion and intention words.',
    why: 'The drill is inspired by the vocabulary-choice structure of Baron-Cohen\'s RMIE, but schematic symbols are not equivalent to the validated photographic assessment.',
    tip: 'Compare all four words before choosing. The options move each round, so position is never a strategy.',
    stack: ['thaler', 'kahneman', 'clear']
  },
  'ride-the-bus': {
    label: 'Party card game', minutes: '5–15 min',
    practice: 'Four phases. Red or Black, Higher or Lower, Inside or Outside, Guess the Suit. Wrong guess = drink. Survive all four to ride the bus clean.',
    why: 'The web side just removes the printed card deck and the lookup. The game is the table play.',
    tip: 'The INSIDE phase is the trickiest. Equal to either card still counts as inside. Use it.',
    stack: ['werbach', 'thaler', 'clear']
  },
  'power-hour': {
    label: '60-minute timer', minutes: '60 min',
    practice: 'Sixty prompts on a sixty-minute timer. Most are "take a sip"; some are special (toast, finish, pass it).',
    why: 'Compressed for the screen — the real game is across an actual hour. The screen just lists what to do at each minute mark.',
    tip: 'Hydrate between rounds. The game is endurance, not sprint.',
    stack: ['thaler', 'clear']
  },
  'buzz-21': {
    label: 'Counting game', minutes: '2–5 min',
    practice: 'Count from 1 to 21. Each turn, advance by 1, 2, or 3. Whoever says 21 drinks.',
    why: 'Classic bar game. Leave your opponent a multiple of 4 and you can always answer back to the next one, until they face 20.',
    tip: 'Stop on 4, 8, 12, 16, then 20. The computer opens, so the first 4 is yours to take.',
    stack: ['thaler', 'kahneman', 'clear']
  },
  'truth-or-dare': {
    label: 'Confession prompts', minutes: '5–15 min',
    practice: 'A random prompt from 30 truths and 30 dares. Answer the truth, do the dare, or drink. 18+ on every entry.',
    why: 'The web side generates the prompt. The game is the table play.',
    tip: 'Lean into the confessions. The best truths are the ones you almost did, not the ones you definitely did.',
    stack: ['thaler', 'clear']
  },
  'higher-lower': {
    label: 'Streak game', minutes: '2–5 min',
    practice: 'Ace is low, king is high. A correct guess extends your streak. A tie or wrong guess resets it. Five misses or the end of the deck ends the round. Your best streak is your score.',
    why: 'Cards are dealt without replacement. You can reason about the remaining ranks, but a winning streak still depends on luck.',
    tip: 'Use the cards shown so far. The deck is finite. Track which ranks are out.',
    stack: ['thaler', 'clear']
  },
  'two-truths': {
    label: 'Deception + voting', minutes: '5 min',
    practice: 'Three statements: two true, one false. The group votes on the lie. 5 rounds. Score = lies caught.',
    why: 'The web side generates the prompts. The game is the deception and the table read.',
    tip: 'Pick truths that sound like lies. The lie should be the most boring statement.',
    stack: ['thaler', 'kahneman', 'clear']
  },
  'tic-tac-toe': {
    label: 'Adversarial lookahead', minutes: '2–5 min',
    practice: 'Read the opponent\u2019s threats while building your own — every move both attacks and blocks.',
    why: 'Perfect play always draws. The drill is detecting forks and double-threats before they resolve, the same lookahead used in any turn-based contest.',
    tip: 'Take the center first. On hard mode, accept that a draw is the win — the CPU never errs.',
    stack: ['kahneman', 'plasticity', 'clear']
  },
  'rock-paper-scissors': {
    label: 'Pattern prediction', minutes: '1–3 min',
    practice: 'Outguess an opponent that watches your habits. Humans are bad at being random — the skill is noticing your own patterns.',
    why: 'Mixed-strategy equilibrium says play each option a third of the time. Almost nobody does; exploiting that bias is the game.',
    tip: 'After losing, switch to the throw that just beat you. Losers escalate; winners repeat.',
    stack: ['kahneman', 'thaler', 'clear']
  },
  'paper-soccer': {
    label: 'Chess-speed tactical soccer', minutes: '5–12 min',
    practice: 'Drag to set direction and power, then let go; drag back to cancel. Bank shots off rails and post rebounds keep the ball alive. Runners move in clear lines.',
    why: 'Alternating straight-line movement creates genuine spatial strategy: every open channel is an avenue for an attack or an interception trap.',
    tip: 'Offside is active: you cannot run past the second-last defender before the ball. Drag back to the ball if you change your mind about a pass.',
    stack: ['kahneman', 'werbach']
  },
  'memory-matrix': {
    label: 'Parallel spatial encoding', minutes: '2–4 min',
    practice: 'Snapshot multiple lit positions at once, then reproduce them after the grid clears.',
    why: 'Unlike Corsi (a path) or Simon (a sequence), this tests simultaneous encoding of several locations — a different load on visuospatial working memory.',
    tip: 'Group the lit cells into shapes or pairs before the grid hides them. A cluster of three is easier than three singles.',
    stack: ['kahneman', 'plasticity', 'clear']
  },
  'six-chambers': {
    label: 'Bayesian updating', minutes: '4–6 min',
    practice: 'Before each pull, name the chance the next pull holds a squib. Then pull and watch the odds the cylinder actually hands you.',
    why: 'Two cylinders, one lesson. Spun each pull, the chance never moves and a safe pull tells you nothing. Walked without spinning, a safe pull narrows the field and the chance climbs: 1/6, 1/5, 1/4, 1/3, 1/2, 1. Most people carry one fixed number and never update it — that is the error this trains out.',
    tip: 'Unspun, surviving makes the next pull MORE dangerous, not less. Count the chambers you have not reached and divide by that.',
    stack: ['kahneman', 'plasticity', 'clear']
  },
  'pirate-tank': {
    label: 'Mental rotation', minutes: '3–5 min',
    practice: 'Work out which hole is the deep one and how far round the barrel it sits, then turn the barrel until that hole faces the blade.',
    why: 'Rotation is easy when the object moves and hard when you have to move instead. The barrel stays still here, so the whole rotation has to happen in your head — which is the direction that is actually worth practising.',
    tip: 'A hole square-on is a circle, edge-on it is a slit, and past the far side it is gone. The deep bore is the one that stays wide and dark.',
    stack: ['plasticity', 'clear']
  },
};

export const PAPER_LINKS = {
  'Jaeggi 2008': 'https://doi.org/10.1073/pnas.0801268105',
  'Miller 1956': 'https://doi.org/10.1037/h0043158',
  'Stroop 1935': 'https://doi.org/10.1037/h0054651',
  'Verbruggen 2008': 'https://doi.org/10.1016/j.tics.2008.07.005',
  'Green 2003': 'https://doi.org/10.1038/nature01647',
  'Dye 2009': 'https://doi.org/10.1111/j.1467-8721.2009.01660.x',
  'Corsi 1972': 'https://doi.org/10.1016/S0010-9452(72)80024-5',
  'Eriksen 1974': 'https://doi.org/10.3758/BF03203267',
  'Yates 1966': 'https://en.wikipedia.org/wiki/Method_of_loci',
  'Reitan 1958': 'https://doi.org/10.1037/h0043828',
  'Shepard 1971': 'https://doi.org/10.1126/science.5547994',
  'Bechara 1994': 'https://doi.org/10.1093/cercor/4.8.813',
  'Frederick 2005': 'https://doi.org/10.1016/j.jesp.2005.02.005',
  'Raven 1936': 'https://en.wikipedia.org/wiki/Raven%27s_Progressive_Matrices',
  'Sternberg 1966': 'https://doi.org/10.1126/science.153.3733.652',
  'Halberda 2008': 'https://doi.org/10.1016/j.cognition.2008.05.007',
  'Berg 1948': 'https://doi.org/10.1037/h0054214',
  'Shallice 1982': 'https://doi.org/10.1016/0028-3932(82)90101-7',
  'Baron-Cohen 2001': 'https://doi.org/10.1006/jecp.2000.2612',
  'Logan 1984': 'https://doi.org/10.1037/0096-1523.10.2.276',
  'Dinges 1997': 'https://doi.org/10.1093/sleep/20.4.267',
  'Kirchner 1958': 'https://doi.org/10.1037/h0045046',
  'Squires 1975': 'https://doi.org/10.1126/science.1188367'
};

export function getBrainGuide(game) {
  return BRAIN_GUIDES[game.id] || {
    label: game.domain,
    minutes: '3–6 min',
    practice: `Use ${game.domain.toLowerCase()} while learning the rules through feedback.`,
    why: 'Games make a skill visible by connecting each decision to an immediate result.',
    tip: 'Play one short round, then name the strategy you would change next time.'
  };
}

export const TRANSFER_CAVEAT = 'This game practises the named task. Broad transfer to unrelated abilities is not promised.';
