import { collection, frame, image, resident, trace } from "./fieldbook";
import type { Visitor } from "./fieldbook";
import type { Walk } from "./model";

const mare = image(
  "b01",
  "A brown and white foal beside a grazing mare in a grassy marsh.",
);
const crab = image(
  "b02",
  "Two dark eyes on stalks above a speckled shell in pale sand.",
);
const plover = image(
  "b03",
  "A small, pale bird with a dark neck band and a short black-tipped bill.",
);
const fieldCrab = image(
  "b04",
  "Tiny separate pits and long grooves cross rough gray sand.",
);
const fieldHoof = image(
  "b05",
  "Three faint rounded impressions in deep shade.",
);

const horseSheet = image("b10", "A horse and its marks on the beach.");
const crabSheet = image("b11", "A ghost crab and its marks in sand.");
const birdSheet = image("b12", "A piping plover and its marks on the shore.");

const hoof = frame(
  horseSheet,
  1,
  "A broad curved groove with clumps of damp sand along its outer edge.",
);
const hoofSide = frame(
  horseSheet,
  2,
  "Side view of a raised, crumbling rim with a hollow inside.",
);
const hoofTrail = frame(
  horseSheet,
  3,
  "A trail of broad depressions between surf and dune grass.",
);
const dents = frame(
  crabSheet,
  1,
  "Two uneven rows of little separate marks cross the frame.",
);
const dentsSide = frame(
  crabSheet,
  2,
  "At sand level the tiny marks have little piles of grains beside them.",
);
const crabTrail = frame(
  crabSheet,
  3,
  "A winding trail between ripples in the sand and a dark hole.",
);
const fan = frame(
  birdSheet,
  1,
  "Two small footprints in damp sand, each with three spreading grooves.",
);
const fanSide = frame(
  birdSheet,
  2,
  "A low view of four impressions near a ridged shell.",
);
const birdTrail = frame(
  birdSheet,
  3,
  "Tiny steps curve across glossy sand along the edge of the surf.",
);

const horse: Visitor = {
  label: "Horse",
  portrait: mare,
  sign: "One broad, rounded rim",
  hint: "Follow the outer edge of the dent around the toe.",
  why: "One broad curve runs around the front of a hoof. A deer’s hoof splits into two pointed halves.",
  choices: [hoof, hoofSide, hoofTrail],
};
const ghost: Visitor = {
  label: "Crab",
  portrait: crab,
  sign: "Rows of separate dents",
  hint: "Look along the trail for clusters of tiny marks that stay separate.",
  why: "A crab can plant several legs close together. The little dents repeat in rows, with sand between their tips.",
  choices: [dents, dentsSide, crabTrail],
};
const bird: Visitor = {
  label: "Shorebird",
  portrait: plover,
  sign: "Three toes meet in a fan",
  hint: "Follow the narrow lines back to the place where they join.",
  why: "Three toe marks meet at the base of one print. A small shorebird fits. Several kinds of plover can leave a fan like this.",
  choices: [fan, fanSide, birdTrail],
};
const cast = [horse, ghost, bird];

const edge = trace(cast, {
  title: "Read the rim",
  photo: hoof,
  task: "Pin the very top of the print, where its sides come together. Who made it? Pick the clue you can see there.",
  clue: "Imagine the deer back in the snow. Does the point inside this hollow split the outer edge?",
  marks: [
    {
      visitor: horse,
      areas: [[50, 14, 21, 14]],
      explain:
        "The small peak inside the dent is a distraction. One smooth arch runs across the top of this hoofprint.",
    },
  ],
  decoys: [
    [18, 19, 6, 6],
    [51, 50, 9, 8],
    [66, 87, 8, 9],
  ],
});
const junction = trace(cast, {
  title: "Read from the tips inward",
  photo: fan,
  task: "Find the lower of these two prints. Pin the spot where the grooves come together, then give the best match and the evidence.",
  clue: "Trace the two short grooves toward the longer one.",
  marks: [{ visitor: bird, areas: [[70, 70, 11, 13]] }],
  decoys: [
    [31, 38, 9, 9],
    [69, 44, 8, 6],
    [80, 35, 6, 7],
  ],
});

const spaced = trace(cast, {
  title: "Skip a step",
  photo: hoofTrail,
  task: "Count from the bottom of the photograph. Pin the first and third prints. Give both the visitor and the feature they share.",
  clue: "The nearest dark hollow is step one. Hop over one hollow and stop at the next.",
  marks: [
    {
      visitor: horse,
      areas: [
        [32, 83, 11, 11],
        [50, 44, 8, 7],
      ],
    },
  ],
  decoys: [
    [49, 59, 5, 6],
    [60, 34, 6, 5],
    [84, 64, 6, 6],
  ],
});
const besideShell = trace(cast, {
  title: "Past the shell",
  photo: fanSide,
  task: "Find the first and third prints counting from the lower left. Pin both, then connect each to the same visitor and clue.",
  clue: "Start with the largest-looking print. Skip the one just below the shell and mark the next one.",
  marks: [
    {
      visitor: bird,
      areas: [
        [20, 81, 13, 14],
        [66, 36, 11, 11],
      ],
    },
  ],
  decoys: [
    [46, 54, 8, 9],
    [24, 14, 9, 8],
    [83, 14, 6, 6],
  ],
});

const trails = image(
  "b13",
  "Two trails in warm sand. One passes a round hole near the top.",
);
const compare = (nearHole: boolean) =>
  trace(cast, {
    title: nearHole ? "A hole and two trails" : "Two paths in the foreground",
    photo: trails,
    task: nearHole
      ? "Stay in the top third. Pin a patch of tracks just below the hole and a print on the other trail. Match each to its visitor and evidence."
      : "This time use the bottom third. Pin a clear example on each trail, then give each a visitor and a clue.",
    clue: "Check which grooves meet and which stay separate. A hole by itself is a poor guide.",
    marks: [
      {
        visitor: ghost,
        areas: nearHole ? [[22, 24, 8, 12]] : [[29, 83, 8, 17]],
      },
      {
        visitor: bird,
        areas: nearHole ? [[74, 19, 8, 18]] : [[77, 78, 9, 17]],
      },
    ],
    decoys: [
      [17, 9, 3, 3],
      [27, 48, 5, 5],
      [76, 47, 4, 4],
      [53, 23, 4, 4],
    ],
  });

const crossing = trace(cast, {
  title: "Four corners of a crossing",
  photo: image(
    "b20",
    "Two diagonal trails cross on sand flecked with pale shells.",
  ),
  task: "Make four pins, one near each corner. Follow each trail across the middle. Pin a clear print at both ends, then match each pin to a visitor and a clue.",
  clue: "Work outward from the crossing. Compare the edges of big marks and look closely at where small grooves meet.",
  marks: [
    {
      visitor: horse,
      areas: [
        [20, 73, 20, 26],
        [79, 21, 20, 21],
      ],
    },
    {
      visitor: bird,
      areas: [
        [19, 15, 18, 15],
        [80, 78, 18, 20],
      ],
    },
  ],
  decoys: [
    [48, 46, 5, 6],
    [41, 54, 5, 7],
    [54, 76, 5, 4],
  ],
});
const winding = trace(cast, {
  title: "Between the big dents",
  photo: image(
    "b21",
    "Four broad dents and a winding trail of tiny marks on damp sand.",
  ),
  task: "Count the four broad prints from left to right. Pin the second and fourth. Then pin a stretch of the little trail above and another below that row. Match each pin to a visitor and a clue.",
  clue: "Follow both edges of the narrow trail. Check a few marks together before deciding what left them.",
  marks: [
    {
      visitor: horse,
      areas: [
        [36, 55, 9, 14],
        [89, 58, 10, 14],
      ],
    },
    {
      visitor: ghost,
      areas: [
        [65, 20, 16, 20],
        [45, 81, 12, 19],
      ],
    },
  ],
  decoys: [
    [51, 49, 3, 4],
    [9, 45, 8, 12],
    [62, 50, 8, 11],
    [82, 24, 4, 4],
  ],
});

const tide = (first: boolean) =>
  trace(cast, {
    title: first ? "The wave cuts in" : "The last few inches",
    photo: first
      ? image(
          "b22",
          "A line of foam cuts across two stretches of small marks. A shell rests near a dent.",
        )
      : image(
          "b23",
          "A smooth, dark band interrupts a thin trail. A separate mark lies next to a strand of seaweed.",
        ),
    task: first
      ? "Pin one clear patch of the broken trail above the foam and one below it. Add a third pin in the dent near the shell. Decide what each spot can tell you."
      : "Pin a clear print above the smooth band and another below it. Then pin the separate dent by the seaweed. Decide how much you can identify from each spot.",
    clue: "Check the shape of each mark and how far apart the marks sit. Does the separate dent give you enough to decide?",
    marks: first
      ? [
          {
            visitor: ghost,
            areas: [
              [20, 21, 8, 21],
              [18, 80, 8, 20],
            ],
            explain:
              "Two rows of separate dents reappear across the foam. The rows stay about the same distance apart. That makes one crab trail a good possibility.",
          },
        ]
      : [
          {
            visitor: bird,
            areas: [
              [55, 19, 11, 18],
              [80, 78, 12, 21],
            ],
            explain:
              "Focus on the fans. Three toes meet in each clear step above and below the wash. The repeated shape and spacing support a shorebird trail. A faint scratch between prints cannot identify a bird.",
          },
        ],
    unknown: {
      area: first ? [77, 29, 9, 12] : [14, 58, 9, 9],
      why: "The separate patch has no clear rim, joined toes or neighbors repeating its shape. Its maker is still a mystery.",
    },
    decoys: first
      ? [
          [20, 49, 5, 4],
          [88, 18, 2, 3],
          [47, 48, 5, 4],
        ]
      : [
          [57, 43, 4, 3],
          [68, 49, 5, 5],
          [21, 13, 5, 5],
        ],
  });

export const beach: Walk = {
  id: "beach",
  biome: "Beach",
  title: "What the wave left behind",
  place: "Assateague Island, Maryland",
  season: "June",
  opening: image(
    "b00",
    "A horse, a ghost crab and a piping plover share a stretch of beach.",
  ),
  intro:
    "A wave rushes up the beach. As it slips back, you see a tiny trail come to a dead stop. Farther on, the marks start again. Did one animal make both stretches? Meet three visitors before the next wave comes in. Use zoom for a close look. On Assateague, keep at least 40 feet from horses, leave burrows alone and stay outside marked nesting areas.",
  residents: [
    resident({
      name: "Free-ranging horse",
      latin: "Equus caballus",
      position: [26, 19],
      portrait: mare,
      detail:
        "Find the foal with the white stripe down its face. This pair lives on the Virginia side of Assateague. A separate herd roams the Maryland side, where our walk begins. Their ancestors lived with people.",
      fact: "Why spend a day at the beach? A horse can get a break from the flies and mosquitoes back in the marsh.",
      movement: [
        "Drum the walk",
        frame(
          horseSheet,
          0,
          "A brown horse lifts one forefoot above wet sand beside the surf.",
        ),
        "Try tapping a finger on your knee for each hoof that comes down at a walk. One, two, three, four. Each foot takes its turn. A horse carries its weight on one big toe per foot. Remember the deer’s two toes in the snow?",
      ],
      print: [
        "Around the bend",
        hoof,
        "Start at the left side of the print. Follow the deep groove up, around the top and down the right. One curve goes all the way around the toe. The point inside the print stops well short of that curve.",
      ],
      angle: [
        hoofSide,
        "At sand level, the grains piled outside the rim look like a tiny wall. Follow its shadow around the hollow. A few clumps have fallen back inside.",
      ],
      trail: [
        "A line of dents",
        hoofTrail,
        "The sea is on the left, the dune grass on the right. Find the nearest rim. Skip one step and look for another. From far away the prints look like little dark holes. Up close they have that familiar round edge.",
      ],
    }),
    resident({
      name: "Atlantic ghost crab",
      latin: "Ocypode quadrata",
      position: [44, 66],
      portrait: crab,
      detail:
        "Find the two dark eyes poking up on stalks. Now trace the speckled shell below them. Its sandy color makes the rest of this little ghost surprisingly hard to see.",
      fact: "Even up here on the beach, a ghost crab breathes with gills. It can get moisture from the sand to keep them damp.",
      movement: [
        "Sideways in a hurry",
        frame(
          crabSheet,
          0,
          "A pale crab holds both claws in front with bent legs out to either side.",
        ),
        "Imagine keeping your nose pointed at the waves as you sidestep along the beach. A crab can scuttle sideways on four pairs of legs. Its two claws can grip food. Sometimes their tips drag a line in the sand.",
      ],
      print: [
        "A trail of commas",
        dents,
        "Read across the sand from left to right. Tiny dents sit in two rows, with a strip of sand between them. Some look like commas. Others overlap or almost disappear.",
      ],
      angle: [
        dentsSide,
        "Lower your view until the sand sparkles. Little piles of grains cast shadows beside the dents. It’s hard to count legs from these marks, but both rows are still there.",
      ],
      trail: [
        "Who lives behind the round door?",
        crabTrail,
        "Start at the bottom left. The two rows bend together and meet a hole near the top right. A ghost crab digs a burrow like this for shelter. Did it go in or come out? This picture leaves that part of the story open.",
      ],
    }),
    resident({
      name: "Piping plover",
      latin: "Charadrius melodus",
      position: [79, 44],
      portrait: plover,
      detail:
        "The orange bill looks as though someone dipped the tip in ink. Find the dark band at the base of the neck. The pale feathers on the bird’s back help it blend in when it stands still.",
      fact: "Listen for a whistle. People named the piping plover after its call. You might hear one before you see it.",
      movement: [
        "Run, pause, peck",
        frame(
          birdSheet,
          0,
          "A pale bird steps to the right with one orange foot above wet sand.",
        ),
        "A plover runs a few steps, stops and looks for something tiny to eat. Damp, open sand is a good place to pick up insects. Follow the legs down to the sand and picture a single foot touching down.",
      ],
      print: [
        "Where three lines meet",
        fan,
        "There are two footprints here. Pick the lower one. Follow the long middle groove to the place where the shorter side grooves join it. Those three spreading toes make one little fan.",
      ],
      angle: [
        fanSide,
        "Find the ridged shell, then look below it. Count the fans on the slanting path. I can see four. The far one is small, but its three lines still come together.",
      ],
      trail: [
        "A trail the tide can reach",
        birdTrail,
        "Start at the bottom and trace the curve toward the foam. Some prints lean a little left, some a little right. Now imagine a wave sweeping away the last few. A trail that seems to stop might simply have lost its next step.",
      ],
    }),
  ],
  comparisons: [
    {
      title: "Three marks or three toes?",
      photo: dents,
      body: "I can pick out three little dents by a crab trail. Does that make them a bird’s footprint? I follow each dent to its end. Sand separates the marks. Then I find a similar cluster farther along.",
      alternate: {
        label: "Compare one bird step",
        photo: fan,
        body: "Here my eye can travel from each tip to the same spot. Three grooves make one footprint. Other plovers leave similar fans. I’d write ‘small shorebird’ in my notebook.",
      },
      detail:
        "When water interrupts a trail, compare the shape and spacing of the marks on either side. If the stretches line up, you have a possible connection.",
    },
    {
      title: "Two tough field photos",
      photo: fieldCrab,
      body: "On this South Carolina beach, start halfway down the photograph. See the short, dark nicks and the longer grooves? The observer recorded ghost crab tracks. With so many scrapes, I’d struggle to count the individual steps.",
      alternate: {
        label: "Try the darker photograph",
        photo: fieldHoof,
        body: "A Maryland observer recorded horse prints here. Start at the lower left. There’s a smaller rounded rim on the right and a third mark high in the frame. If you can barely make them out, imagine how easily a tracker could miss a step in poor light.",
      },
      detail:
        "A field note can tell us more than a single photo. Say what you can see, then say what you learned from the observer.",
    },
  ],
  bank: collection(cast),
  hunts: ["find", "match", "pair"],

  practice: [
    [edge, junction],
    [spaced, besideShell],
    [compare(true), compare(false)],
  ],
  exams: [
    [crossing, tide(true)],
    [winding, tide(false)],
  ],
  takeaway:
    "You found a way across a gap by matching the marks on either side. Our next walk crosses the white dunes of New Mexico. Can the wind hide a trail as neatly as a wave?",
  references: [
    [
      "Assateague National Seashore · two horse herds",
      "https://www.nps.gov/asis/learn/nature/horses.htm",
    ],
    [
      "Assateague National Seashore · wildlife watching",
      "https://www.nps.gov/asis/planyourvisit/wildlife-viewing-and-safety-tips.htm",
    ],
    [
      "University of Florida · how ghost crabs keep their gills damp",
      "https://blogs.ifas.ufl.edu/volusiaco/2022/10/14/spooky-sea-life/",
    ],
    [
      "Virginia Cooperative Extension · the four-beat walk",
      "https://www.pubs.ext.vt.edu/content/dam/pubs_ext_vt_edu/406/406-105/4H-931.pdf#page=7",
    ],
    [
      "University of Arizona · horse tracks",
      "https://extension.arizona.edu/sites/default/files/2025-05/Track-and-Scat-Glovebox-Guide.pdf#page=37",
    ],
    [
      "Maryland State Archives · Atlantic ghost crabs",
      "https://2024mdmanual.msa.maryland.gov/msa/mdmanual/01glance/wildlife/crustaceans/html/crustaceans.html",
    ],
    [
      "Anthony Martin · how crab legs leave tracks",
      "https://www.georgialifetraces.com/2013/12/19/on-the-8th-day-of-ichnology-my-island-gave-to-me-8-crab-legs-walking/",
    ],
    [
      "Gulf Islands National Seashore · burrows and track shapes",
      "https://www.nps.gov/guis/learn/nature/ghostcrab.htm",
    ],
    [
      "Assateague National Seashore · plover habitat and nesting areas",
      "https://www.nps.gov/asis/learn/nature/resource-brief-piping-plover.htm",
    ],
    [
      "Piping Plover Volunteer Guide · tracks in sand",
      "https://atlanticflywayshorebirds.org/outreach/Piping_Plover_Volunteer_Guide.pdf#page=9",
    ],
    [
      "Anthony Martin · another plover’s prints",
      "https://www.georgialifetraces.com/2013/12/16/on-the-11th-day-of-ichnology-my-island-gave-to-me-11-plovers-probing/",
    ],
    ["USFWS · mare and foal", "https://www.fws.gov/media/mare-and-her-foal"],
    ["USFWS · Atlantic ghost crab", "https://www.fws.gov/media/ghost-crab-3"],
    [
      "USFWS · piping plover field marks and call",
      "https://www.fws.gov/media/piping-plover-walking-beach",
    ],
    [
      "Ari Hippensteal · South Carolina ghost crab tracks",
      "https://www.inaturalist.org/observations/315590653",
    ],
    [
      "orionid · horse prints in Maryland",
      "https://www.inaturalist.org/observations/396178988",
    ],
  ],
};
