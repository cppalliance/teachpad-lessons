import { collection, frame, image, resident, trace } from "./fieldbook";
import type { Visitor } from "./fieldbook";
import type { Investigation, Walk } from "./model";

const deer = image(
  "f01",
  "A deer browses at the edge of a clearing. Its tail hangs down.",
);
const bear = image(
  "f02",
  "Two round ears and a tan muzzle among green leaves and branches.",
);
const turkey = image(
  "f03",
  "A dark bird with a red throat and black and white bands along its folded wing.",
);

const atlas = image(
  "f05",
  "A scale beside a row of ten wild turkey wing feathers. Pale stripes cross dark vanes.",
);
const joined = image(
  "f06",
  "Several dark clumps in grass beside a broad, dry leaf.",
);
const amber = image(
  "f07",
  "Dark droppings among leaves, with a smooth orange oval at the left.",
);
const parkPrint = image(
  "f04",
  "A deep hollow and a row of smaller marks in wet mud. A pale leaf lies at the left.",
);

// The independent finds have their own observations. A species identification
// in the source record does not determine what a photograph can show.
const whole: Investigation = {
  title: "A feather in the grass",
  photo: image(
    "f24",
    "One striped feather in dry grass with its shaft sloping up to the right.",
  ),
  task: "Pin the very tip of the feather, at the opposite end from the bare quill. How far can you take the comparison with the turkey wing in the field guide?",
  clue: "Follow the shaft upward. Can you see the outline at the far end and where the pale bars stop?",
  options: [
    { label: "Similar to the wing sample" },
    { label: "A confirmed match to this bird" },
    { label: "The tip is out of sight" },
  ],
  reasonPrompt: "Which features can you compare?",
  reasons: [
    "Bars stop far below a long plain tip",
    "Light bars near a curved tip",
    "Only the shaft is visible",
    "Both feathers have the same measured length",
  ],
  targets: [
    {
      label: "Similar to the wing sample",
      reason: "Light bars near a curved tip",
      areas: [[57, 17, 6, 6]],
      explain:
        "The outline curves around the tip, with a pale bar close by. Both details resemble the turkey wing sample. The photo has no scale, and a resemblance cannot tie this feather to a bird on our trail.",
    },
  ],
  decoys: [
    [46, 41, 4, 4],
    [42, 80, 4, 4],
    [73, 35, 4, 5],
  ],
};

const cropped: Investigation = {
  title: "At the edge of the photograph",
  photo: image(
    "f25",
    "A long feather among brown leaves. A twig lies across the lower part of the photograph.",
  ),
  task: "Follow the feather toward the upper right. Pin the last bit you can see. How much of this find can you compare with the turkey wing sample?",
  clue: "Trace the shaft as far as it goes. Did you reach a natural end or the edge of the picture?",
  options: [
    { label: "Pattern visible, tip uncertain" },
    { label: "Complete, pointed tip" },
    { label: "Complete, rounded tip" },
  ],
  reasonPrompt: "What would improve the comparison?",
  reasons: [
    "A closer shot of just the middle",
    "A foot measurement from a nearby track",
    "A whole feather view with a scale",
    "A wider view of the nearby leaves",
  ],
  targets: [
    {
      label: "Pattern visible, tip uncertain",
      reason: "A whole feather view with a scale",
      areas: [[93, 6, 7, 6]],
      explain:
        "The pale bars run across a dark feather, but its far end goes out of the frame. A full view with a ruler could show the tip, the last bar and the length. The picture gives no reason to call the feather broken.",
    },
  ],
  decoys: [
    [9, 89, 5, 5],
    [42, 59, 5, 6],
    [80, 71, 5, 5],
  ],
};

const pellets: Investigation = {
  title: "One on its own",
  photo: image(
    "f26",
    "Dark ovals scattered over fallen leaves, with a dense pile in the middle.",
  ),
  task: "Look directly below the big pile, near the center line of the photograph. Pin the lone oval resting on a brown leaf there. Compare it with the pile. Which field note would you keep?",
  clue: "Trace the edge of the lone oval and the edge of one in the middle of the pile. Is there a bigger clump holding the little shapes together?",
  options: [
    { label: "Pellets like the deer sample" },
    { label: "Seeds inside one clump" },
    { label: "The hoofprint maker left these" },
  ],
  reasonPrompt: "Which detail supports the note?",
  reasons: [
    "One soft mass holds all the ovals",
    "Similar ovals have separate edges",
    "The ground is covered in leaves",
    "A split hoof surrounds the pile",
  ],
  targets: [
    {
      label: "Pellets like the deer sample",
      reason: "Similar ovals have separate edges",
      areas: [[51, 80, 7, 6]],
      explain:
        "You can trace around that whole pellet. Many more of the same shape sit loosely together above it. Deer scat can look like this. Nothing in this view connects the pile to any particular hoofprint.",
    },
  ],
  decoys: [
    [8, 78, 4, 5],
    [26, 31, 4, 5],
    [58, 52, 5, 5],
  ],
};

const seeds: Investigation = {
  title: "What was for dinner?",
  photo: image(
    "f27",
    "A dark mass with small glossy shapes lies among twigs and dry needles.",
  ),
  task: "Pin a patch of glossy ovals near the center of the dark mass. Compare the ovals with the material between them. What can you tell about the meal?",
  clue: "Zoom in. Can you see a rough, dark material wrapped around smooth pieces? Think about the orange piece in the field guide.",
  options: [
    { label: "Food containing seeds" },
    { label: "Only one kind of fruit" },
    { label: "An entirely leafy meal" },
  ],
  reasonPrompt: "Which part of the sample tells you?",
  reasons: [
    "Twigs around the edge",
    "A loose pile of separate pellets",
    "Leaf veins on the surface",
    "Smooth seeds set in rough material",
  ],
  targets: [
    {
      label: "Food containing seeds",
      reason: "Smooth seeds set in rough material",
      areas: [[49, 51, 18, 18]],
      explain:
        "The smooth shapes sit in a larger mass with a very different texture. The observer recorded seeds in this sample. They give us a clue about food, without proving the exact menu or linking the meal to a paw print.",
    },
  ],
  decoys: [
    [56, 15, 4, 5],
    [18, 72, 4, 5],
    [84, 59, 4, 5],
  ],
};

const dinner: Investigation = {
  title: "What passed through?",
  photo: amber,
  task: "Pin the bright orange oval sticking out of the dark clump on the left. Decide how it relates to the rest of this pile.",
  clue: "Follow the edge of the orange piece. See where it slips beneath the darker surface.",
  options: [
    { label: "A piece of food" },
    { label: "A separate dropping" },
    { label: "An imprint in the soil" },
  ],
  reasonPrompt: "What can you see around the oval?",
  reasons: [
    "It sits by itself on bare soil",
    "Rough material covers part of it",
    "Two pointed hollows lie beside it",
  ],
  targets: [
    {
      label: "A piece of food",
      reason: "Rough material covers part of it",
      areas: [[30, 46, 7, 6]],
      explain:
        "The observer reported seeds. You found one smooth piece embedded in a rough clump. That observation tells us something about a meal.",
    },
  ],
  decoys: [
    [32, 19, 4, 6],
    [15, 82, 4, 5],
    [72, 37, 5, 4],
  ],
};

const clumps: Investigation = {
  title: "One piece or many?",
  photo: joined,
  task: "Look for smaller oval shapes packed together at the bottom right of the pile. Pin that patch. How would you describe the shape of these droppings?",
  clue: "Look to the right of the broad leaf. Follow the seams where one rounded lump touches the next.",
  options: [
    { label: "Pellets stuck together" },
    { label: "A single smooth tube" },
    { label: "Loose seeds in the grass" },
  ],
  reasonPrompt: "Which detail supports this shape?",
  reasons: [
    "Each piece lies on its own",
    "A smooth outer surface has no seams",
    "Rounded pieces meet along seams",
  ],
  targets: [
    {
      label: "Pellets stuck together",
      reason: "Rounded pieces meet along seams",
      areas: [[63, 67, 9, 10]],
      explain:
        "Along the lower right edge, small rounded pieces press against each other. Deer pellets sometimes stick together. There’s no clear view of what this deer ate.",
    },
  ],
  decoys: [
    [38, 31, 4, 4],
    [27, 74, 5, 5],
    [75, 24, 5, 5],
  ],
};

const hoofSheet = image(
  "f10",
  "A deer walking in the forest and three views of hoofprints.",
);
const pawSheet = image(
  "f11",
  "A bear walking in the forest and three views of its paw prints.",
);
const birdSheet = image(
  "f12",
  "A turkey walking in the forest and three views of its tracks.",
);

const hoof = frame(
  hoofSheet,
  1,
  "Two tapered impressions side by side in damp earth.",
);
const hoofSide = frame(
  hoofSheet,
  2,
  "A low view of two hollows with a ridge between them.",
);
const hoofTrail = frame(
  hoofSheet,
  3,
  "Paired hollows repeat in gaps among fallen leaves.",
);

const paw = frame(
  pawSheet,
  1,
  "Five small hollows form a row above one broad pad.",
);
const pawSide = frame(
  pawSheet,
  2,
  "A row of toe dents lies above a longer impression with a heel.",
);
const pawTrail = frame(pawSheet, 3, "A trail of wide prints across damp soil.");

const fan = frame(
  birdSheet,
  1,
  "Three long grooves spread from one place in the soil.",
);
const fanSide = frame(
  birdSheet,
  2,
  "A low view of narrow grooves pressed into damp ground.",
);
const fanTrail = frame(
  birdSheet,
  3,
  "Spreading grooves appear in several patches of earth.",
);

const split: Visitor = {
  label: "Split hoof",
  portrait: deer,
  sign: "Two tapering halves of one print",
  hint: "Look for a ridge of soil dividing each print into two parts.",
  why: "The two tapering hollows fit together as one split hoof, just like the deer tracks in the snow.",
  choices: [hoof, hoofSide, hoofTrail],
};
const broad: Visitor = {
  label: "Bear-like paw",
  portrait: bear,
  sign: "A row of toes beside a broad pad",
  hint: "Find the widest hollow and check for a row of toe dents along one edge.",
  why: "A row of short toe marks beside one wide pad fits a bear paw. A faint toe can disappear into the edge of the print.",
  choices: [paw, pawSide, pawTrail],
};
const bird: Visitor = {
  label: "Bird with spreading toes",
  portrait: turkey,
  sign: "Three long grooves meeting in a fan",
  hint: "Follow three long grooves inward to a single junction in the mud.",
  why: "Three long toes spread from one foot. A turkey could make a print like this. A smaller bird could fool us in a close view without a scale.",
  choices: [fan, fanSide, fanTrail],
};
const cast = [split, broad, bird];

const realPaw = trace(cast, {
  title: "A find from Shenandoah",
  photo: parkPrint,
  task: "Find the clearest footprint. Pin the center of its broadest pad. Match that pin to a visitor and the feature that backs your choice.",
  clue: "Start with the pale leaf. Find the row of dents beside it. What larger shape sits just below them?",
  marks: [
    {
      visitor: broad,
      areas: [[42, 65, 12, 11]],
      explain:
        "Park staff identified a black bear track in this October mud. The broad pad is easy to see. The toe marks above it run together at the edges, so an exact count is harder.",
    },
  ],
  decoys: [
    [22, 40, 4, 5],
    [40, 34, 4, 5],
    [76, 62, 5, 4],
  ],
});

function measure(right: boolean): Investigation {
  const end = right ? "Just under 32 cm" : "Just under 24 cm";
  return {
    title: "How long is one feather?",
    photo: atlas,
    task:
      "Zoom in on the feather at the far " +
      (right ? "right" : "left") +
      ". Pin the two ends you’d use to measure its full length. Name each part and give its reading on the scale at the left.",
    clue: "The bare quill counts too. Trace the grid line from each end back to the scale. Look at the numbers just above and below the line.",
    options: [
      { label: "Quill end" },
      { label: "Feather tip" },
      { label: "Last pale bar" },
    ],
    reasonPrompt: "Where does this end reach?",
    reasons: [
      "At zero",
      "Near 4 cm",
      "Just under 24 cm",
      "Just under 32 cm",
      "Near 36 cm",
    ],
    targets: [
      {
        label: "Quill end",
        reason: "At zero",
        areas: [right ? [94, 76, 4, 4] : [12, 76, 4, 4]],
        explain:
          "The bare shaft extends below the feathery part. Its bottom rests on the zero line.",
      },
      {
        label: "Feather tip",
        reason: end,
        areas: [right ? [92, 25, 4, 4] : [14, 38, 4, 4]],
        explain: right
          ? "The tip reaches just below the 32 cm line. The last pale bar ends several centimeters short of the tip."
          : "The curved edge of the tip reaches a little above 22 cm and just below 24 cm. A view cut off at the last pale bar would miss the end.",
      },
    ],
    decoys: right
      ? [
          [94, 34, 3, 3],
          [90, 62, 3, 3],
          [64, 16, 3, 3],
        ]
      : [
          [12, 47, 3, 3],
          [11, 69, 3, 2],
          [22, 29, 3, 3],
        ],
  };
}

const pointFan = trace(cast, {
  title: "Find the junction",
  photo: fan,
  task: "Pin the point where the long grooves meet. Choose a visitor and the observation that fits this mark.",
  clue: "Try following the longest groove down from the top until the two sloping lines join it.",
  marks: [{ visitor: bird, areas: [[53, 66, 9, 10]] }],
  decoys: [
    [53, 24, 4, 6],
    [34, 43, 4, 5],
    [72, 40, 5, 4],
  ],
});

const twoTrails = image(
  "f13",
  "A path beside a tree root and another through a gap in the leaves on the right.",
);
function compare(upper: boolean): Investigation {
  return trace(cast, {
    title: upper ? "Above the root" : "Below the root",
    photo: twoTrails,
    task: upper
      ? "There are two trails. Find the highest print on each and put one pin in each print. Give each a visitor and an observation."
      : "Compare the lowest print on each trail. Place one pin per print, then choose a visitor and observation for each.",
    clue: "Look for one broad pad behind a row of toe dents on one side. On the other, trace the thin grooves to the place where they meet.",
    marks: [
      { visitor: broad, areas: upper ? [[25, 18, 8, 8]] : [[28, 67, 9, 19]] },
      { visitor: bird, areas: upper ? [[71, 8, 6, 8]] : [[78, 84, 7, 11]] },
    ],
    decoys: [
      [69, 23, 4, 4],
      [78, 40, 4, 4],
      [69, 63, 4, 5],
      [49, 55, 4, 4],
    ],
  });
}

const deerBear = trace(cast, {
  title: "Lanes through the acorns",
  photo: image(
    "f20",
    "A nearly vertical line of marks crosses a row running left to right.",
  ),
  task: "Place four pins. Follow the upright trail from the top print to the last whole one above the cut-off print at the bottom. Pin those two. For the crossing trail pin the far left and far right prints. Match each pin to a visitor and an observation.",
  clue: "Zoom in where the two trails meet. Follow the row of toe dents to another wide pad. Which trail has two narrowing halves instead?",
  marks: [
    {
      visitor: split,
      areas: [
        [23, 10, 5, 7],
        [19, 74, 5, 8],
      ],
    },
    {
      visitor: broad,
      areas: [
        [9, 54, 7, 9],
        [89, 44, 7, 9],
      ],
    },
  ],
  decoys: [
    [21, 49, 4, 5],
    [51, 50, 4, 6],
    [69, 43, 4, 5],
    [28, 83, 4, 4],
  ],
});
const birdDeer = trace(cast, {
  title: "Two trails draw closer",
  photo: image(
    "f21",
    "Two slanting rows of impressions get close together at the right edge of a muddy clearing.",
  ),
  task: "On each path, pin the leftmost and the rightmost print. Match all four pins to the visitors and observations that fit. Check the two prints close together on the right before moving on.",
  clue: "Read each print on its own. Is there a ridge between two hollows or a junction where three grooves meet?",
  marks: [
    {
      visitor: bird,
      areas: [
        [13, 86, 7, 10],
        [92, 35, 6, 8],
      ],
    },
    {
      visitor: split,
      areas: [
        [8, 33, 6, 8],
        [88, 17, 5, 7],
      ],
    },
  ],
  decoys: [
    [26, 38, 4, 5],
    [50, 54, 4, 5],
    [73, 43, 5, 5],
    [80, 77, 4, 4],
  ],
});

const coveredBird = trace(cast, {
  title: "The missing step",
  photo: image(
    "f22",
    "A strip of fallen leaves cuts across a short path. A separate mark sits near an acorn on the left.",
  ),
  task: "Pin the two clear prints closest to the strip of leaves, one above and one below. Add a third pin in the faint dent just right of the big acorn on the left. What can you support at each pin?",
  clue: "Look for the same meeting point of three grooves on either side of the leaves. Check whether you can find that structure beside the acorn.",
  marks: [
    {
      visitor: bird,
      areas: [
        [63, 33, 6, 8],
        [67, 80, 7, 10],
      ],
      explain:
        "Three long grooves meet in both prints. The two fans line up across the leaves, so one bird trail could account for both. We can’t count any steps hidden underneath.",
    },
  ],
  unknown: {
    area: [20, 43, 6, 7],
    why: "There’s a hollow near the acorn. No clear fan, split or pad with a row of toes survives there. An acorn by itself cannot tell us who visited.",
  },
  decoys: [
    [69, 13, 5, 6],
    [62, 51, 5, 5],
    [34, 87, 4, 5],
  ],
});

const coveredPaw = trace(cast, {
  title: "A break between the trees",
  photo: image(
    "f23",
    "A trail runs between tree trunks and disappears under leaves. A pale stick lies beside a shallow hollow on the right.",
  ),
  task: "Mark the two clear steps nearest the leaves, one just above the gap and one just below. Add a third pin in the hollow to the right of the pale stick. Choose a visitor or leave a mark unresolved. Support each choice.",
  clue: "Compare the rows of toes on either side of the gap, even if the pads have different lengths. What parts are still visible by the stick?",
  marks: [
    {
      visitor: broad,
      areas: [
        [41, 25, 6, 7],
        [30, 67, 6, 10],
      ],
      explain:
        "Both clear prints have a row of toes and a wide pad. A shorter front paw and a longer back foot fit the same bear trail through this patch of leaves.",
    },
  ],
  unknown: {
    area: [89, 55, 8, 9],
    why: "The hollow by the stick has a rounded rim. It lacks a clear toe row, a split or a fan. A nearby trail can’t fill in the missing parts.",
  },
  decoys: [
    [53, 12, 5, 6],
    [16, 86, 4, 6],
    [39, 51, 5, 5],
    [77, 51, 3, 5],
  ],
});

export const forest: Walk = {
  id: "forest",
  biome: "Forest",
  title: "The feather by the footprints",
  place: "Shenandoah, Virginia",
  season: "October",
  intro:
    "Crunch, crunch, crunch. Then silence. The oaks have dropped so many leaves that you can only see the path in patches. A shower has turned those patches into soft mud. Meet three visitors who pass through these woods. We brought their separate sightings together for this picture.",
  opening: image(
    "f00",
    "A turkey at left, a deer near the middle and a bear on the right among autumn trees.",
  ),
  residents: [
    resident({
      name: "White-tailed deer",
      latin: "Odocoileus virginianus",
      portrait: deer,
      position: [49, 23],
      detail:
        "An old friend from the snow. This deer stood at the edge of a Shenandoah clearing in November. Follow the back down to the tail. Can you spot the narrow white fringe?",
      fact: "When a startled deer races away with its tail raised, the bright white underside flashes like a flag.",
      movement: [
        "Walking in its own footsteps",
        frame(hoofSheet, 0, "A deer takes a step among fallen leaves."),
        "Pick a front hoof. Imagine the spot it will leave behind as it lifts. A hind hoof can land in nearly the same place. Four legs can leave a surprisingly narrow trail, and a single deep mark can hold two steps.",
      ],
      print: [
        "Back to the split hoof",
        hoof,
        "Look for the two hollows that narrow toward one end. They fit together as one hoofprint. Remember those two halves at Acadia? The snowy rim has gone, but the shape came with us.",
      ],
      angle: [
        hoofSide,
        "Here’s another print from lower down. Look along the thin ridge of earth between the hollows. A deer running fast can push those two halves farther apart.",
      ],
      trail: [
        "Windows in the leaves",
        hoofTrail,
        "Start at the nearest clear print. Find the little ridge again in another patch of mud. A tear in a leaf can imitate the split. Check for the hollows on either side of it.",
      ],
    }),
    resident({
      name: "American black bear",
      latin: "Ursus americanus",
      portrait: bear,
      position: [84, 26],
      detail:
        "Look up into this tree at Shenandoah. Two round ears poke out above the branches. Then a pale muzzle comes into view. The park photographer caught this climber on a summer day, while the leaves were green.",
      fact: "An oak can give a bear two things. Acorns provide a fall feast, and a big hollow trunk can become a winter den.",
      movement: [
        "A foot with a heel",
        frame(pawSheet, 0, "A black bear strides across the forest floor."),
        "Look under the bear’s chin. One front paw is about to touch down. Picture a broad print there. Now look back at the foot that’s lifting off the trail. A back foot can leave a much longer heel.",
      ],
      print: [
        "What counts as a toe?",
        paw,
        "First find the biggest hollow. That’s the pad. Look along one side of it for the row of little hollows made by the toes. A bear has five toes on each paw. A sharp dot beyond a toe may come from a claw.",
      ],
      angle: [
        pawSide,
        "Here’s a different paw print. Follow the long heel back from the pad. Look again at the row of toes. The smallest toe sometimes leaves almost no mark, so check another step before you settle on a count.",
      ],
      trail: [
        "One trail, different feet",
        pawTrail,
        "Start at the bottom and skip a step. You’ll find another broad print with a row of toes. Go back to the one you skipped and follow the long heel. Those different shapes can belong to the same bear.",
      ],
    }),
    resident({
      name: "Wild turkey",
      latin: "Meleagris gallopavo",
      portrait: turkey,
      position: [20, 45],
      detail:
        "The red throat caught my eye first. Now look farther back at the folded wing. Find the narrow stripes of white and dark brown. Remember that pattern for a find later on.",
      fact: "Turkeys scratch through fallen leaves for food. Come evening, a whole group can fly up into the trees to sleep.",
      movement: [
        "A rake with toes",
        frame(birdSheet, 0, "A turkey steps through fallen leaves."),
        "Follow one long leg down to the ground. Scratch, step, scratch. A turkey’s feet can rake leaves out of the way to reach a hidden snack. A scuffed patch gives you a place to start looking for a clear step.",
      ],
      print: [
        "A fourth toe that comes and goes",
        fan,
        "Trace the three long grooves inward to the spot where they meet. Turkeys have a fourth toe too. It points backward and sometimes leaves a short mark behind the fan.",
      ],
      angle: [
        fanSide,
        "Here’s another example seen from down near the mud. Try finding the three long grooves even where a shadow crosses them. The little back toe can miss the ground entirely.",
      ],
      trail: [
        "A leaf that grew toes",
        fanTrail,
        "Find two fans in the soil. Veins on a leaf spread out too, but they keep branching until they reach its edge. A turkey’s toes press grooves in the ground. On the beach a small bird left a similar fan. Without a scale, it’s hard to tell how big this foot was.",
      ],
    }),
  ],

  comparisons: [
    {
      title: "A muddy October print",
      photo: parkPrint,
      body: "A park photographer found this black bear track in Shenandoah in October. Start with the little pale leaf at the left. Trace the row of marks beside it. I can see the broad pad underneath, even where the toe marks blur together.",
      alternate: {
        label: "Compare a clear paw",
        photo: paw,
        body: "Look for the same arrangement. I’d expect five toes on a bear paw. On muddy ground, some toes barely show. I’d use the clearest print on the trail to check the others.",
      },
    },
    {
      title: "The last pale stripe",
      photo: atlas,
      body: "These wing feathers came from a known wild turkey. Pick one of the long feathers near the middle of the row. Follow its shaft, the stiff stem, all the way up from the bare quill. Look for the last pale stripe near the tip. Can you follow the curve around the tip too? Trace a grid line from each end to the numbers on the left. The bare quill starts at zero and the numbers give lengths in centimeters (cm).",
      alternate: {
        label: "See the folded wing",
        photo: turkey,
        body: "Look at the stripes near the back of the folded wing. You can see the pattern here, but it’s hard to trace a single feather from end to end. On a loose feather, check the whole outline, the bars and the length if there’s a scale.",
      },
      detail:
        "A row of stripes alone leaves room for other birds. If you find a feather outside, take a picture and leave it where it lies.",
    },
    {
      title: "A pile of clues",
      photo: joined,
      body: "Trackers call droppings scat. Here’s a white-tailed deer sample from Pennsylvania. The dark clumps look almost solid. Zoom in on the lower right of the pile. See the little round outlines pressed together? Deer pellets can stick together or fall separately.",
      alternate: {
        label: "Look inside a bear sample",
        photo: amber,
        body: "Now try this bear sample from Kentucky. A smooth orange piece peeks out of the rough brown surface on the left. The observer recorded seeds. Zoom in where that piece disappears into the clump. Some of a meal survived the trip.",
      },
      detail:
        "Use the photos for close looks. In the woods, keep your distance from droppings.",
    },
    {
      title: "The story I almost told",
      photo: hoof,
      body: "Imagine finding this print just beside a striped feather. I’m tempted to say a deer startled a turkey and the turkey took off. What did I actually see? One split hoofprint. A feather. I could have walked past that feather yesterday.",
      alternate: {
        label: "Check the meal again",
        photo: amber,
        body: "Now add the seed in this photograph. Can we pick out which visitor ate it? The observer identified bear scat in Kentucky. That tells us about the sample. There’s no link to the tracks in our Virginia woods.",
      },
      detail:
        "Keep each finding on its own line. A picture of two visitors together would give that story a much better start.",
    },
  ],
  bank: collection(cast),
  hunts: ["odd", "match", "pair", "find"],
  practice: [
    [realPaw, pointFan],
    [compare(true), compare(false)],
    [measure(false), measure(true)],
    [dinner, clumps],
  ],
  exams: [
    [deerBear, coveredBird, whole, pellets],
    [birdDeer, coveredPaw, cropped, seeds],
  ],
  takeaway:
    "You can follow a trail through a break in the leaves, compare a feather and find a clue to a meal. Keep those findings separate until you can connect them. Down in Big Cypress, a snake has left its skin behind. How much of its story will that tell us?",
  references: [
    [
      "Shenandoah National Park · autumn in the mountains",
      "https://www.nps.gov/shen/planyourvisit/fall.htm",
    ],
    [
      "Shenandoah National Park · mammals",
      "https://www.nps.gov/shen/learn/nature/upload/508_SHEN_SpeciesChecklist_Mammals.pdf#page=2",
    ],
    [
      "Shenandoah National Park · bears, acorns and dens",
      "https://www.nps.gov/shen/learn/nature/black-bear.htm",
    ],
    [
      "Shenandoah National Park · wild turkeys in week 38",
      "https://www.nps.gov/shen/learn/nature/2018-year-of-the-bird-2.htm",
    ],
    [
      "Missouri Department of Conservation · white-tailed deer",
      "https://mdc.mo.gov/discover-nature/field-guide/white-tailed-deer",
    ],
    [
      "MassWildlife · overlapping steps and toe counts",
      "https://www.mass.gov/news/get-to-know-animal-tracks",
    ],
    [
      "Maryland DNR · deer prints and pellets",
      "https://dnr.maryland.gov/wildlife/Documents/Common-Deer-Sign.pdf",
    ],
    [
      "Missouri Department of Conservation · black bear tracks",
      "https://mdc.mo.gov/discover-nature/field-guide/american-black-bear",
    ],
    [
      "National Park Service · food remains in bear scat",
      "https://www.nps.gov/glba/learn/nature/bear-sign.htm",
    ],
    [
      "National Park Service · turkey feeding and roosting",
      "https://npgallery.nps.gov/AssetDetail/92023097-d4dc-4057-ada8-d42108f34b56",
    ],
    [
      "USDA · wild turkey tracks with and without the back toe",
      "https://www.aphis.usda.gov/sites/default/files/Wild-Turkeys-WDM-Technical-Series.pdf#page=7",
    ],
    [
      "South Carolina DNR · bars and tips on outer wing feathers",
      "https://www.dnr.sc.gov/wildlife/turkey/turkeyage.html",
    ],
    [
      "USFWS · wild turkey wing feathers",
      "https://www.fws.gov/lab/featheratlas/feather.html?Bird=WITU_primary_fmle",
    ],
    [
      "USFWS · limits of a feather comparison",
      "https://www.fws.gov/lab/featheratlas/faq.html",
    ],
    [
      "National Park Service · leave what you find",
      "https://www.nps.gov/articles/000/idkt_lnt4.htm",
    ],
    [
      "CDC · avoiding contact with animal waste",
      "https://www.cdc.gov/baylisascaris/prevention/index.html",
    ],
  ],
};
