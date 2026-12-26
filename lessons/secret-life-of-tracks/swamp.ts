import { collection, frame, image, resident, trace } from "./fieldbook";
import type { Visitor } from "./fieldbook";
import type { Investigation, Walk } from "./model";

const alligator = image(
  "s01",
  "A low, ridged back breaks the surface of the water behind a long snout.",
);
const raccoon = image(
  "s02",
  "A masked face peers down from the fork of a tree.",
);
const otter = image(
  "s03",
  "A small brown head in a wake of ripples below a green bank.",
);
const snake = image(
  "s04",
  "A snake with large dark blotches swims beside a rock in clear water.",
);

const tire = image(
  "s05",
  "A narrow furrow passes through bands of patterned marks. Several impressions lie beside it.",
);
const marl = image(
  "s06",
  "Two pairs of dark impressions on pale ground divided by cracks.",
);
const overlap = image(
  "s07",
  "Two sets of rounded hollows touch at the center of a patch of pale sand.",
);
const head = image(
  "s08",
  "A transparent, hollow skin with a rounded end and a pattern of scales.",
);
const sleeve = image(
  "s09",
  "A long, empty skin loops back on itself in the grass.",
);
const beach = image(
  "s16",
  "Several impressions in dark wet sand, with strong shadows at the tips of the toes.",
);

const crossedTread: Investigation = {
  title: "Traffic on the path",
  photo: tire,
  task: "Place two pins. Mark the clearest spread print immediately to the left of the long furrow. Then pin the band of tiny repeating shapes to the right of the furrow, above the big foot. What made each pattern?",
  clue: "Start halfway down the furrow. Compare the size and spacing of the marks. Which ones repeat in exactly the same order all the way across?",
  options: [
    { label: "Tire tread" },
    { label: "Alligator-like foot" },
    { label: "Tail drag" },
  ],
  reasons: [
    "One continuous channel",
    "Spreading toes beside a drag",
    "Rows of matching small blocks",
    "A paw with short, round toes",
  ],
  targets: [
    {
      label: "Alligator-like foot",
      reason: "Spreading toes beside a drag",
      areas: [[34, 41, 7, 6]],
      explain:
        "The toes spread from a single foot. There’s another spread print across the furrow. Together the feet and the drag fit an alligator.",
    },
    {
      label: "Tire tread",
      reason: "Rows of matching small blocks",
      areas: [[76, 42, 13, 5]],
      explain:
        "Those little blocks repeat in precise rows all the way across the picture. A tire rolled through here too.",
    },
  ],
  decoys: [
    [49, 32, 3, 5],
    [60, 50, 5, 5],
    [21, 66, 4, 4],
  ],
};

const crackedEarth: Investigation = {
  title: "The lines that keep going",
  photo: marl,
  task: "Find the lower pair of prints. Pin its clearest set of fingers. Then pin the narrow dark line that runs across the ground just above those fingertips. How can you tell the two marks apart?",
  clue: "Follow the narrow lines. Some stop together at a palm. Others split up and keep going across the ground.",
  options: [
    { label: "Crack" },
    { label: "Raccoon-like paw" },
    { label: "Webbed paw" },
  ],
  reasons: [
    "Long fingers run into a palm",
    "Short toes with webbing between them",
    "Thin branching lines continue beyond the mark",
    "A broad, continuous drag",
  ],
  targets: [
    {
      label: "Raccoon-like paw",
      reason: "Long fingers run into a palm",
      areas: [[33, 78, 7, 8]],
      explain:
        "The hand shape is sharpest on the left of the lower pair. The toes end together at the palm. Park staff identified these raccoon tracks in the Everglades.",
    },
    {
      label: "Crack",
      reason: "Thin branching lines continue beyond the mark",
      areas: [[34, 67, 7, 3]],
      explain:
        "The thin dark line divides and runs across the surface. None of its branches ends in a paw pad.",
    },
  ],
  decoys: [
    [54, 29, 6, 6],
    [46, 82, 5, 5],
    [83, 50, 4, 5],
  ],
};

const cap: Investigation = {
  title: "A window in the skin",
  photo: head,
  task: "Find the little round window on the right of this snake’s head. Pin its center. Put a second pin on the small scales just above the thumbnail. Name the parts and compare their outlines.",
  clue: "One of the clear scales covered an eye. Farther down the skin, look for a patch of repeated shapes.",
  options: [
    { label: "Eye cap" },
    { label: "Neck scales" },
    { label: "Belly plates" },
  ],
  reasons: [
    "Several long bars across the body",
    "One clear curved dome with a rim",
    "Small scales in repeating rows",
    "A gap with ragged edges",
  ],
  targets: [
    {
      label: "Eye cap",
      reason: "One clear curved dome with a rim",
      areas: [[54, 17, 5, 5]],
      explain:
        "The clear window is the outer layer of the scale that protected the eye. It can come away in one piece with the rest of the skin.",
    },
    {
      label: "Neck scales",
      reason: "Small scales in repeating rows",
      areas: [[51, 60, 9, 7]],
      explain:
        "Rows of small scales cover the neck. Compare them with the much bigger plates between the eyes.",
    },
  ],
  decoys: [
    [44, 13, 4, 4],
    [43, 33, 4, 5],
    [32, 28, 4, 5],
  ],
};

const plates: Investigation = {
  title: "The inside-out sleeve",
  photo: sleeve,
  task: "Start at the loose end on the right. Pin the pale row where it bends over the highest part of that arch. Which surface of the snake was it on? What pattern backs your choice?",
  clue: "Look at how far each scale reaches across the width of the skin. Compare those shapes with the scales behind a snake’s head.",
  options: [
    { label: "Belly" },
    { label: "Top of the head" },
    { label: "Side of the neck" },
  ],
  reasons: [
    "Large plates surrounding a round window",
    "Many small scales on each row",
    "Broad plates crossing the body",
    "A single crease running lengthwise",
  ],
  targets: [
    {
      label: "Belly",
      reason: "Broad plates crossing the body",
      areas: [[78, 36, 8, 6]],
      explain:
        "The plates cross the skin like the steps of a ladder. A snake’s belly can leave that pattern in a shed. The plates alone don’t tell us which snake.",
    },
  ],
  decoys: [
    [21, 42, 5, 4],
    [44, 59, 5, 4],
    [63, 48, 4, 4],
  ],
};

// Each exam uses a different shed and a separate field encounter. A name in
// an observation record cannot link that find to the reconstructed bank.
const windows: Investigation = {
  title: "Two windows and a shield",
  photo: image(
    "s24",
    "A thin translucent skin on a pale surface. Light glints on two bulges near the upper end.",
  ),
  task: "Pin the center of the more completely visible window. Follow a line toward its partner and pin the large central plate halfway between them. Identify the window and its evidence. For the plate, name it and choose the next step in comparing watersnakes.",
  clue: "One window is folded against the left edge. Find its twin. Look for a flat, angular plate between the two curved shapes.",
  options: [
    { label: "Eye cap" },
    { label: "Head scale" },
    { label: "Belly plate" },
    { label: "Torn opening" },
  ],
  reasonPrompt: "Which notebook entry can you support?",
  reasons: [
    "A dome covers the eye position on a shed",
    "This shape alone proves a brown watersnake",
    "Request a side view of this head from eye to lip",
    "A gap in the skin reveals a missing eye",
    "A bar crosses the width of the body",
  ],
  targets: [
    {
      label: "Eye cap",
      reason: "A dome covers the eye position on a shed",
      areas: [[60, 40, 7, 8]],
      explain:
        "Light reflects off the surface inside the rim. The dome on the right and its partner on the left mark the eye positions. This is an empty skin.",
    },
    {
      label: "Head scale",
      reason: "Request a side view of this head from eye to lip",
      areas: [[43, 40, 5, 9]],
      explain:
        "The large central plate is one piece of a pattern. To compare watersnakes I’d ask for a side view of this same head, especially the scales between the eye and upper lip. The plate alone can’t identify the snake or connect it to a trail.",
    },
  ],
  decoys: [
    [29, 39, 4, 6],
    [42, 17, 5, 4],
    [52, 65, 4, 5],
    [62, 85, 4, 5],
  ],
};

const fold: Investigation = {
  title: "One long ridge?",
  photo: image(
    "s25",
    "A narrow translucent strip with an uneven lower end. A dark line runs down its length.",
  ),
  task: "Halfway down the photo, pin the narrow band of scales bunched together along the length of this fragment. Add a pin on a patch of open, oval scales just to its right. How did the long lines form? Which extra view would help you check the oval scales for keels?",
  clue: "Follow the dark line over several scale edges. A true keel would begin again inside each scale. How clearly can you see the centers?",
  options: [
    { label: "Fold in the skin" },
    { label: "Keels unresolved" },
    { label: "Definitely smooth scales" },
    { label: "Brown watersnake confirmed" },
  ],
  reasonPrompt: "Which note belongs here?",
  reasons: [
    "The line passes across several scale boundaries",
    "Request a side-lit close-up of these scale centers",
    "A single crease proves the whole row has keels",
    "Ask for a photo of a nearby trail",
    "No visible ridge means the scale must be smooth",
  ],
  targets: [
    {
      label: "Fold in the skin",
      reason: "The line passes across several scale boundaries",
      areas: [[60, 50, 6, 6]],
      explain:
        "That long crease bunches several rows together. A keel is a ridge on an individual scale. A fold can run across many of them.",
    },
    {
      label: "Keels unresolved",
      reason: "Request a side-lit close-up of these scale centers",
      areas: [[72, 46, 5, 8]],
      explain:
        "You can see the edges of the scales more clearly than the centers. Side light across intact scales from this same shed could reveal a repeating ridge. Even then, several snakes have keels. Nothing here ties the shed to the groove in the mud.",
    },
  ],
  decoys: [
    [28, 12, 4, 5],
    [56, 26, 5, 5],
    [64, 66, 4, 4],
    [81, 81, 4, 4],
  ],
};

const soles: Investigation = {
  title: "Foot traffic on Wabasso Island",
  photo: image(
    "s26",
    "Bands of impressions in pale sand. A short brown stick lies above the middle.",
  ),
  task: "This Florida beach has at least three kinds of marks. Pin the V-shaped bars at top left, the slanted dashes halfway down the right side and the compact impression just below the stick. Classify all three. You can use a label more than once.",
  clue: "Trace a few dashes back to the next row. Which group of marks has a pad in place of a repeating design?",
  options: [
    { label: "Tread pattern" },
    { label: "Paw impression" },
    { label: "Proof of webbing" },
    { label: "Split hoof" },
  ],
  reasonPrompt: "What can you make out?",
  reasons: [
    "Nested V shapes repeat at regular intervals",
    "Rounded toes sit around a pad",
    "Short matching slashes form rows",
    "A clear membrane joins two toes",
    "Two hollows taper to a point",
  ],
  targets: [
    {
      label: "Tread pattern",
      reason: "Nested V shapes repeat at regular intervals",
      areas: [[30, 8, 10, 7]],
      explain:
        "The ridges turn together at the same angle over and over. That’s a tread design. We can’t count how many people passed through.",
    },
    {
      label: "Tread pattern",
      reason: "Short matching slashes form rows",
      areas: [[80, 48, 12, 11]],
      explain:
        "The short diagonal marks recur in neat rows. Their pattern differs from the V shapes, but both fit a tread.",
    },
    {
      label: "Paw impression",
      reason: "Rounded toes sit around a pad",
      areas: [[53, 54, 10, 8]],
      explain:
        "The observer recorded an otter track. The paw interrupts the patterned marks. I can see individual toes and a pad, but a clear impression of the webbing is hard to find here.",
    },
  ],
  decoys: [
    [47, 28, 3, 5],
    [30, 39, 5, 4],
    [29, 81, 4, 4],
    [67, 92, 4, 5],
  ],
};

const channel: Investigation = {
  title: "The bend at the water’s edge",
  photo: image(
    "s27",
    "A dark trail stretches across open ground and bends toward shrubs at the far right.",
  ),
  task: "Study this trail from Naples, Florida. Halfway up the photograph, pin the narrow channel between the two rough rows. Which visitor would you keep on your list? Choose the photograph that would best test your reading.",
  clue: "Look beside the channel for repeated hollows. Imagine a closer view that could show whether the two rows hold distinct foot shapes.",
  options: [
    { label: "Possible alligator" },
    { label: "Brown watersnake confirmed" },
    { label: "Definitely an otter slide" },
    { label: "Two people walking together" },
  ],
  reasonPrompt: "What would you ask the photographer for?",
  reasons: [
    "A closer look at the channel alone",
    "A close view of several steps flanking this drag",
    "A portrait of the nearest swimming animal",
    "A photo of a similar bend on another bank",
  ],
  targets: [
    {
      label: "Possible alligator",
      reason: "A close view of several steps flanking this drag",
      areas: [[58, 50, 4, 7]],
      explain:
        "The observer reported alligator sign. A long drag between repeated impressions fits that idea. I’d check several steps beside it for unequal, spreading feet before claiming a match. This distant view won’t give us a reliable toe count.",
    },
  ],
  decoys: [
    [49, 51, 3, 4],
    [65, 52, 3, 4],
    [82, 16, 4, 4],
    [56, 76, 3, 4],
  ],
};

const sleeveDetail = image(
  "s15",
  "Rows of small, narrow shapes in a strip of skin stretched across wooden boards.",
);
const gatorViews = image(
  "s10",
  "An alligator walking and three views of its trail.",
);
const raccoonViews = image(
  "s11",
  "A raccoon walking and three views of its prints.",
);
const otterViews = image(
  "s12",
  "An otter on land and three views of its tracks.",
);
const snakeViews = image(
  "s13",
  "A snake in motion and three views of unidentified grooves.",
);

const splay = frame(gatorViews, 1, "Spread toes beside a channel in damp mud.");
const splaySide = frame(
  gatorViews,
  2,
  "A low view of the raised mud around long toe marks.",
);
const drag = frame(
  gatorViews,
  3,
  "A long furrow with impressions on both sides.",
);
const fingers = frame(
  raccoonViews,
  1,
  "Slender toe marks reach into a palm beside a longer print.",
);
const fingersSide = frame(
  raccoonViews,
  2,
  "Long narrow impressions seen from close to the ground.",
);
const pairs = frame(
  raccoonViews,
  3,
  "Hand-shaped prints repeat in pairs on the mud.",
);
const rounds = frame(otterViews, 1, "Rounded toe marks around a wide paw pad.");
const roundsSide = frame(
  otterViews,
  2,
  "A low view of short toes and a broad pad.",
);
const bounds = frame(otterViews, 3, "Staggered rounded prints on a damp bank.");
const groove = frame(
  snakeViews,
  1,
  "A curve in the mud with no distinct prints beside it.",
);
const grooveSide = frame(snakeViews, 2, "A shallow channel in low light.");
const bends = frame(snakeViews, 3, "A winding line through the mud.");

const spread: Visitor = {
  label: "Alligator-like trail",
  portrait: alligator,
  sign: "Spread toes beside a long drag",
  hint: "Look to either side of the channel. Can you see long toes reaching out at different angles?",
  why: "A furrow with spreading feet along its edges fits an alligator trail. The furrow alone would leave room for other explanations.",
  choices: [splay, drag, tire],
};
const hands: Visitor = {
  label: "Raccoon-like feet",
  portrait: raccoon,
  sign: "Long fingers leading into a palm",
  hint: "Look for a small hand. The long, narrow fingers run right into the palm.",
  why: "Long, narrow fingers reach into a palm. A walking raccoon can leave a small hand next to the longer footprint of the opposite back foot.",
  choices: [fingers, fingersSide, pairs, marl],
};
const paws: Visitor = {
  label: "Otter-like paws",
  portrait: otter,
  sign: "Short rounded toes around a broad pad",
  hint: "Find a broad pad. Look for the arc of short, rounded toes at its edge.",
  why: "Short rounded toes around a broad pad fit an otter better than the raccoon’s long fingers. The skin between the toes can leave a shallow mark in soft mud.",
  choices: [rounds, roundsSide, bounds, beach, overlap],
};
// A winding channel can be compared as a shape. None of these scenes
// documents a snake making one, so it cannot key a visitor match.
const cast = [spread, hands, paws];
const trailChoices: Visitor[] = [
  ...cast,
  {
    label: "Confirmed snake trail",
    portrait: snake,
    sign: "A snake visible making this exact mark",
    hint: "Look for a direct link between the animal and the mark.",
    why: "A single groove can have many causes.",
    choices: [],
  },
];

const residents = [
  resident({
    name: "American alligator",
    latin: "Alligator mississippiensis",
    portrait: alligator,
    position: [41, 26],
    detail:
      "This alligator in Big Cypress is almost underwater. Follow the line of bumps along its back toward the broad snout. At the far end, the nostrils face up. A little bit of nose above the surface is enough for a breath.",
    fact: "An alligator can dig a pool that holds water as the swamp dries. Fish and other visitors can use that pool too. People call it a gator hole.",
    movement: [
      "The part that stays down",
      frame(gatorViews, 0, "An alligator steps across a muddy bank."),
      "Start at the snout and follow the body back past the legs. When a foot lifts, the heavy tail can still be touching the ground. Imagine what the mud would look like after a few more steps.",
    ],
    print: [
      "Different feet on the same animal",
      splay,
      "An alligator has five toes on each front foot and four on each back foot. Look for the spread of the toes. A shallow step might leave only a few long marks. Look for a clearer neighbor before you start counting.",
    ],
    angle: [
      splaySide,
      "From down here the rim around a toe can look as wide as the toe itself. Follow the hollow between the ridges. Check the lengths of the marks and how far they spread.",
    ],
    trail: [
      "The edges of the furrow",
      drag,
      "Look at the long mark through the middle. Hide both sides with your hands. Could water have cut a channel here? Uncover the edges. Repeated spreading feet beside a drag make a better case for an alligator.",
    ],
  }),
  resident({
    name: "Raccoon",
    latin: "Procyon lotor",
    portrait: raccoon,
    position: [13, 33],
    detail:
      "A masked face peers down at the photographer from an Everglades tree. Look at the little paws gripping the trunk. Spread your own fingers and imagine pressing them into the mud.",
    fact: "A raccoon can climb a tree, swim a stream and dine on fruit, eggs or crayfish. A hollow tree near water makes a good den.",
    movement: [
      "A partner for each step",
      frame(
        raccoonViews,
        0,
        "A raccoon strides over mud, ringed tail behind it.",
      ),
      "Pick out a front foot. As this raccoon walks, a back foot from the other side of the body can land beside the place that front foot touched. One animal can make a trail of pairs.",
    ],
    print: [
      "A hand and a heel",
      fingers,
      "Start at the ends of the five long fingers. Trace them back into a little palm. A back foot can leave a much longer heel. Compare how far the two prints extend behind their toes.",
    ],
    angle: [
      fingersSide,
      "Look into the narrow grooves from this angle. The long fingers reach all the way to the palm. It’s easy to lose a finger in the shadows.",
    ],
    trail: [
      "One trail, two shapes",
      pairs,
      "Find one pair, then skip ahead to another. Can you spot the hand shape twice? In this view the longer heel keeps showing up on the right. Look at several steps in the field, where the longer foot can switch sides.",
    ],
  }),
  resident({
    name: "North American river otter",
    latin: "Lontra canadensis",
    portrait: otter,
    position: [83, 27],
    detail:
      "Follow those ripples in Big Cypress to the little brown head. Most of the swimmer is hidden. Below the surface a long body, thick tail and four webbed feet help it move through the water.",
    fact: "A river otter can travel overland between fishing spots. Sometimes it even slides in mud. A smooth streak on a bank might have more than one possible maker.",
    movement: [
      "A swimmer on the run",
      frame(
        otterViews,
        0,
        "A long-bodied otter moves to the right across the bank.",
      ),
      "Watch where those short legs tuck under the long body. When an otter bounds, its feet can land close together. Then there’s a jump to the next group. Think back to the squirrel in the snow.",
    ],
    print: [
      "Two visitors with five toes",
      rounds,
      "An otter has five toes on each foot, just like a raccoon. Compare the short, rounded toe marks around this pad with the long fingers you just saw. A shallow bridge between the toes can show where a web touched down.",
    ],
    angle: [
      roundsSide,
      "In a low view the deepest toes stand out. The web often leaves no clear mark at all. Look at the shape of the toes and pad together, then check another print.",
    ],
    trail: [
      "When the spacing changes",
      bounds,
      "Start at the bottom and follow the rounded prints. They’re staggered down the bank. Near the far end two prints sit quite close together. If a paw lands on an earlier print, it can hide toes and make two steps look like one.",
    ],
  }),
  resident({
    name: "Brown watersnake",
    latin: "Nerodia taxispilota",
    portrait: snake,
    position: [58, 57],
    detail:
      "Start behind the head of this Florida swimmer. Look for dark, square blotches down the back and more marks on the sides. In a tree over the water those patches can blend into the shade.",
    fact: "A brown watersnake eats mostly fish, including catfish. If startled on a branch it can drop into the water. Give wild snakes plenty of space.",
    movement: [
      "A wave that travels",
      frame(
        snakeViews,
        0,
        "A brown snake swims to the right in shallow water.",
      ),
      "Follow the bends from the head toward the tail. A snake can send a wave of bends down its body. In water it pushes against the water. On land it can push against rough spots. That way of moving is called lateral undulation.",
    ],
    print: [
      "An unidentified groove",
      groove,
      "Here’s a new patch of ground. Follow one edge of the curve. I can’t find a foot shape along it. A snake could have passed here. Can you think of anything else that might draw a curve?",
    ],
    angle: [
      grooveSide,
      "A ridge catches the light from this angle. A trickle of water could leave a channel. A trailing tail might draw part of a curve too. Seeing the edge more clearly still leaves us several choices.",
    ],
    trail: [
      "Who drew that line?",
      bends,
      "My first guess was a snake. Then I remembered the otter slide and the alligator’s tail. I’d want to see the animal making this exact mark before naming it. In the notebook I’ll write “winding groove, maker unresolved.”",
    ],
  }),
];

const comparisons: Walk["comparisons"] = [
  {
    title: "Where the tire crossed",
    photo: tire,
    body: "A photographer in Apopka, Florida, found two kinds of traffic. I can trace a tire tread across the picture by its repeating blocks. A furrow cuts across it. Zoom in just left of the furrow and find the toes spread across the tread. Across the furrow is a second foot. Now I can make a case for an alligator.",
    alternate: {
      label: "Take away the feet",
      photo: groove,
      body: "Try the same test here. I can trace the channel, but I can’t find two clear steps beside it. The similar line caught my eye. The missing feet changed my answer.",
    },
    detail:
      "In real photos, keep an eye out for shoe soles and tires. Evenly spaced blocks, slashes or zigzags can belong to a tread.",
  },
  {
    title: "When the ground cracks",
    photo: marl,
    body: "The ground here in the Everglades is a pale mud called marl. Start at the bottom left, where the marks are darkest. Those long fingers come together in a raccoon’s palm. Follow a crack across the dry surface above them. It branches off and keeps going.",
    alternate: {
      label: "Compare an otter on sand",
      photo: beach,
      body: "This otter walked on a beach in Washington State. Compare the short toes around each broad pad with those long fingers. The angled light casts a sharp shadow at each tip. One foot alone won’t tell us how far the animal traveled.",
    },
  },
  {
    title: "Two paws, how many otters?",
    photo: overlap,
    body: "Now we’re on pale Florida sand. These two prints almost merge. Trace the arc of toes on the upper left and find its pad. Start over at the lower right. The two pads are easier to separate than the toes in the middle.",
    alternate: {
      label: "Compare the separated paws",
      photo: beach,
      body: "I can see at least three clear sets of toes here. A count of the feet that touched down is a poor count of the animals. One otter has four paws and can use them over and over.",
    },
    detail:
      "A single photograph of a trail might show several steps by one animal, or tracks left hours apart by different animals.",
  },
  {
    title: "How a snake leaves its glasses behind",
    photo: head,
    body: "A snake sheds the outer layer of its skin, often turning it inside out like a sleeve. This empty head was photographed in Hollywood, Florida. Zoom in on the little round window on the right. A clear scale covers each eye. Its outer layer can come off too. Another name for an eye cap is a spectacle.",
    alternate: {
      label: "See the belly of a different shed",
      photo: sleeve,
      body: "Follow the arch on the right of this skin from Kitty Hawk, North Carolina. Broad plates cross the belly like ladder steps. Now go back to the first picture. Behind the large head plates are rows of much smaller scales.",
    },
    detail:
      "These are separate finds. Neither was found attached to our swimmer. Leave sheds where you find them. Get a closer look here with the zoom control.",
  },
  {
    title: "A ridge on every scale?",
    photo: sleeveDetail,
    body: "This Wisconsin find was recorded as a garter snake shed. Zoom in where the narrow scales run across the wood. A ridge down the middle of a single scale is called a keel. Look for a line that starts again inside the next scale. I can make out the edges here, but the centers are hard to read.",
    alternate: {
      label: "Compare the living swimmer",
      photo: snake,
      body: "Both the brown watersnake and the Florida green watersnake have strong keels. A sharp view of the scales between the eye and upper lip could help tell them apart. We’d need that view of the same animal. A portrait of a different swimmer won’t do.",
    },
    detail:
      "A fold can cross several scales. To check for keels, look for a side-lit photograph of a flat patch of this same skin. Even a clear ridge leaves several possible species.",
  },
];

const touching: Investigation = {
  title: "Tease apart the overlap",
  photo: overlap,
  task: "Find the two arcs of toes. Pin the center of the pad behind each arc. Which count would you put in the notebook? Use the same note for both pins if it fits.",
  clue: "Count the pads beneath the toes. One animal can step twice.",
  options: [
    { label: "Two visible paw prints" },
    { label: "Two otters together" },
    { label: "One split hoof" },
  ],
  reasonPrompt: "Which observation backs that count?",
  reasons: [
    "Each arc of toes has its own pad",
    "Two visitors appear in the frame",
    "A ridge runs between pointed halves",
  ],
  targets: [
    {
      label: "Two visible paw prints",
      reason: "Each arc of toes has its own pad",
      areas: [
        [37, 42, 8, 8],
        [60, 61, 9, 8],
      ],
      explain:
        "The pads meet in the middle. A separate arc of toes goes with each one. A single otter could make both prints.",
    },
  ],
  decoys: [
    [34, 28, 4, 4],
    [69, 49, 4, 4],
    [28, 71, 4, 4],
  ],
};

const separate: Investigation = {
  title: "The third print",
  photo: beach,
  task: "Find the three clearest arcs of toes. Pin the pad behind each arc. Which count would you put in the notebook? Support the count with a feature at every pin.",
  clue: "Compare the two higher prints with the lowest one. Three feet touching the ground could all belong to a single animal.",
  options: [
    { label: "At least three paw prints" },
    { label: "Exactly three animals" },
    { label: "Three bare heels" },
  ],
  reasonPrompt: "What supports the count?",
  reasons: [
    "Three independent trails cross the beach",
    "A long heel ends in five narrow fingers",
    "Rounded toes curve around each pad",
  ],
  targets: [
    {
      label: "At least three paw prints",
      reason: "Rounded toes curve around each pad",
      areas: [
        [33, 35, 7, 8],
        [59, 31, 7, 8],
        [68, 65, 8, 9],
      ],
      explain:
        "The toes have short, rounded ends. Each arc has a pad behind it. Three impressions are easy to see. The number of otters that made them remains open.",
    },
  ],
  decoys: [
    [44, 35, 3, 4],
    [78, 61, 2, 4],
    [49, 51, 4, 4],
    [8, 88, 4, 4],
  ],
};

const references: Walk["references"] = [
  [
    "Big Cypress · the rise and fall of the water",
    "https://www.nps.gov/bicy/learn/nature/hydrologicactivity.htm",
  ],
  [
    "Big Cypress · the gator hole at Kirby Storter",
    "https://www.nps.gov/bicy/planyourvisit/kirby-storter-roadside-park.htm",
  ],
  [
    "Big Cypress · local mammals",
    "https://www.nps.gov/bicy/learn/nature/upload/BICY_Mammal-Checklist_2026.pdf#page=2",
  ],
  [
    "Big Cypress · local reptiles",
    "https://www.nps.gov/bicy/learn/nature/upload/BICY_Reptile-Checklist_2026.pdf#page=2",
  ],
  [
    "Smithsonian · alligator feet, tail and snout",
    "https://www.nationalzoo.si.edu/animals/american-alligator",
  ],
  [
    "Kim Cabrera · photographs of alligator tracks and tail drags",
    "https://www.bear-tracker.com/AlligatorTracksSigns.html",
  ],
  [
    "Missouri Department of Conservation · raccoons and their prints",
    "https://mdc.mo.gov/discover-nature/field-guide/raccoon",
  ],
  [
    "Mississippi State University Extension · raccoon walking pairs",
    "https://extension.msstate.edu/blogs/extension-for-real-life/how-identify-raccoon-and-opossum-tracks",
  ],
  [
    "Everglades National Park · how marl forms",
    "https://www.nps.gov/ever/learn/nature/evergeology.htm",
  ],
  [
    "Florida Fish and Wildlife · river otters",
    "https://myfwc.com/wildlifehabitats/profiles/mammals/aquatic/river-otter/",
  ],
  [
    "New York State · otter travel on land and in water",
    "https://dec.ny.gov/nature/animals-fish-plants/river-otter",
  ],
  [
    "Susan Morse · comparing raccoon and otter tracks",
    "https://northernwoodlands.org/articles/article/tracking-tips-raccoon-or-otter",
  ],
  [
    "River Otter Ecology Project · webbing, slides and tracks",
    "https://riverotterecology.org/otter-spotters-field-guide/",
  ],
  [
    "Smithsonian · how snakes move",
    "https://www.nationalzoo.si.edu/news/news/how-do-snakes-move-without-legs",
  ],
  [
    "Florida Museum · brown watersnake markings and behavior",
    "https://www.floridamuseum.ufl.edu/florida-snake-id/snake/brown-watersnake/",
  ],
  [
    "Florida Museum · Florida green watersnake head scales and keels",
    "https://www.floridamuseum.ufl.edu/florida-snake-id/snake/florida-green-watersnake/",
  ],
  [
    "New South Wales Environment · shedding and the clear eye cap",
    "https://www.environment.nsw.gov.au/topics/animals-and-plants/native-animals/native-animal-facts/reptiles/snakes",
  ],
  [
    "University of Washington · belly plates and back scales on a shed",
    "https://courses.washington.edu/chordate/453photos/skin_photos/special_integument2.htm",
  ],
  [
    "University of Massachusetts · smooth and keeled scales",
    "https://www.umass.edu/nrec/snake_pit/pages/scales.html",
  ],
  [
    "National Park Service · leave what you find",
    "https://www.nps.gov/articles/000/idkt_lnt4.htm",
  ],
];

const doubleTrack = image(
  "s14",
  "Two trails run along a strip of mud beside the water.",
);

function compare(outer: boolean): Investigation {
  return trace(trailChoices, {
    title: outer ? "Two sets of five" : "A little farther in",
    photo: doubleTrack,
    task: outer
      ? "On the left trail, look for the small prints without a long heel. Pin the highest and lowest of those. On the right trail, pin the highest and lowest prints. Match all four to visitors and observations."
      : "On the left, pin the two small hand shapes nearest the middle of the trail, skipping the highest and lowest hands. On the right, count in from each end and pin the second print from each end. Give each pin a visitor and a reason.",
    clue: "In the pairs look for long, slim toes. Compare them with the shape of the toes along the other trail. A count of five could fit either visitor.",
    marks: [
      {
        visitor: hands,
        areas: outer
          ? [
              [28, 10, 4, 4],
              [16, 68, 5, 7],
            ]
          : [
              [35, 24, 4, 5],
              [23, 45, 4, 6],
            ],
      },
      {
        visitor: paws,
        areas: outer
          ? [
              [55, 12, 5, 4],
              [70, 75, 8, 10],
            ]
          : [
              [62, 22, 5, 5],
              [76, 51, 7, 7],
            ],
      },
    ],
    decoys: [
      [29, 21, 4, 5],
      [31, 39, 4, 6],
      [59, 40, 4, 4],
      [26, 61, 4, 6],
      [21, 89, 5, 5],
    ],
  });
}

const crossDrag = trace(trailChoices, {
  title: "Two paths at the tree root",
  photo: image(
    "s20",
    "A horizontal channel between prints crosses a line of smaller marks on the left.",
  ),
  task: "Two routes cross. On the upright route pin the very highest and the very lowest prints. Along the other route use only the prints above the channel. Pin the far left and far right ones. Choose a visitor and an observation for each of your four pins.",
  clue: "Start at the crossing and trace the channel out to both edges. Which toes spread to the sides? Which other prints look like hands?",
  marks: [
    {
      visitor: spread,
      areas: [
        [8, 40, 7, 6],
        [91, 41, 6, 5],
      ],
      explain:
        "Wide, spreading toes appear along the same drag on both sides of the crossing. An alligator fits. The furrow alone would be a weaker clue.",
    },
    {
      visitor: hands,
      areas: [
        [19, 10, 4, 5],
        [23, 91, 4, 5],
      ],
      explain:
        "Each little hand has long fingers beside a longer footprint. That pairing continues across the drag. The crossing doesn’t tell us whether the visitors met.",
    },
  ],
  decoys: [
    [22, 47, 3, 5],
    [39, 41, 4, 4],
    [56, 50, 4, 3],
    [18, 86, 3, 5],
    [93, 61, 4, 5],
  ],
});

const crossPaws = trace(trailChoices, {
  title: "Four corners, two journeys",
  photo: image(
    "s21",
    "Two slanting trails come together in the middle of a muddy patch.",
  ),
  task: "Pin the print closest to each of the four corners. Trace the paths through the meeting point. Match all four pins to visitors and observations. Check which shape turns up again on the far side before you commit.",
  clue: "Compare the length of the toes in opposite corners. One kind of foot has a longer heel nearby.",
  marks: [
    {
      visitor: hands,
      areas: [
        [10, 85, 5, 6],
        [91, 8, 5, 5],
      ],
      explain:
        "Long fingers meet the palm at lower left and upper right. Beside each hand there’s a longer heel. That diagonal fits a raccoon.",
    },
    {
      visitor: paws,
      areas: [
        [8, 7, 5, 5],
        [93, 94, 5, 6],
      ],
      explain:
        "Rounded toes around a pad repeat along the other diagonal. An otter fits those paws, even where a web is hard to see.",
    },
  ],
  decoys: [
    [81, 17, 5, 6],
    [40, 47, 4, 4],
    [50, 44, 3, 4],
    [49, 57, 4, 4],
    [17, 82, 3, 5],
  ],
});

const brokenPaws = trace(trailChoices, {
  title: "The line by the roots",
  photo: image(
    "s22",
    "A shallow reflective pool cuts through a trail on the right. A separate narrow mark curves below a root on the left.",
  ),
  task: "On the right, pin the lowest print above the water and the highest one below. On the left pin the middle bend of the separate narrow mark by the roots. Decide which findings you can connect. Match each pin or leave it unresolved, with a reason.",
  clue: "Match the shape of the toes across the water. Check the edges of the separate curve for the same evidence before linking it to either bank.",
  marks: [
    {
      visitor: paws,
      areas: [
        [75, 24, 5, 5],
        [85, 60, 5, 5],
      ],
      explain:
        "Both groups show short toes around broad pads. The paws line up across the pool well enough for one otter trail. There’s no way to count the steps under the water.",
    },
  ],
  unknown: {
    area: [18, 49, 5, 8],
    why: "The short curve below the root has no repeating foot pattern. A trickle, a tail or a moving body could leave a mark here. The otter-like paws across the pool can’t settle it.",
  },
  decoys: [
    [86, 10, 4, 4],
    [65, 42, 4, 4],
    [73, 66, 4, 4],
    [70, 87, 4, 5],
  ],
});

const brokenDrag = trace(trailChoices, {
  title: "Two long lines",
  photo: image(
    "s23",
    "A deep furrow disappears into water on the left. A separate line arcs along the right side.",
  ),
  task: "Follow the deep furrow on the left. On its right rim, pin the closest footprint above the water and the closest footprint below. Put a third pin halfway down the separate curve on the far right. What can you support at each pin?",
  clue: "Trace each furrow separately. Does each have repeated, spreading toe marks on its banks?",
  marks: [
    {
      visitor: spread,
      areas: [
        [26, 23, 5, 4],
        [28, 54, 5, 6],
      ],
      explain:
        "Spread toes flank the deep drag on both banks. The drag lines up across the pool, and so do the feet. An alligator crossing the wet patch could account for both sections.",
    },
  ],
  unknown: {
    area: [81, 51, 5, 11],
    why: "The line on the right bends too, but there are no clear steps beside it. Water or a passing animal could leave a channel. A second alligator is only a guess.",
  },
  decoys: [
    [14, 23, 4, 4],
    [19, 39, 4, 4],
    [12, 58, 4, 4],
    [29, 84, 5, 5],
  ],
});

export const swamp: Walk = {
  id: "swamp",
  biome: "Swamp",
  title: "The visitor with no footprints",
  place: "Big Cypress, Florida",
  season: "January",
  opening: image(
    "s00",
    "A raccoon on a log at left, an alligator on the bank, an otter in the water at right and a brown watersnake coiled on roots in front.",
  ),
  intro:
    "In the wet season, fish could swim over some of this ground. Now the water is dropping. Fresh mud can hold the shape of a single toe. One of these four visitors can dig a pool deep enough to outlast the dry spell. Another has no toes at all. Explore their separate sightings from here, safely away from the bank.",
  residents,
  comparisons,
  bank: collection(cast),
  hunts: ["match", "pair", "find", "odd"],
  practice: [
    [touching, separate],
    [crossedTread, crackedEarth],
    [compare(true), compare(false)],
    [cap, plates],
  ],
  exams: [
    [crossDrag, brokenPaws, soles, windows],
    [crossPaws, brokenDrag, channel, fold],
  ],
  takeaway:
    "In Maine you followed whole groups of feet. On the beach and in the dunes you read what water and wind left behind. A blanket of leaves and a muddy pool asked you to bridge a gap. Here you found a good reason to leave one line in the notebook open. What would you want to see next?",
  references,
};
