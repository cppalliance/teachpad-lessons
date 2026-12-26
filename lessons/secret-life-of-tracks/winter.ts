import { collection, frame, image, resident, trace } from "./fieldbook";
import type { Visitor } from "./fieldbook";
import type { Photo, Walk } from "./model";

const hare = image(
  "w01",
  "Black-tipped ears rise above a white face. Long feet tuck under the coat.",
);
const squirrel = image(
  "w02",
  "A rusty head with a pale eye ring peeks out of a tunnel in deep snow.",
);
const deer = image(
  "w03",
  "A gray-brown doe stands among snow patches and dry grass.",
);
const wild = image(
  "w04",
  "Impressions in coarse snow. Some are much wider than others.",
);
const hollow = image(
  "w05",
  "A line of deep hollows runs across blue snow near a dark treeline.",
);
const h = image(
  "w06",
  "Four dimples in sunlit snow. Two long ones sit above a staggered pair.",
);
const s = image(
  "w07",
  "Wide-set impressions above two closely spaced little marks.",
);
const group = (key: string) => image(key, "Winter observations in the woods");
const moving = (key: string, alt: string) => frame(group(key), 0, alt);
const ht = frame(
  group("w10"),
  1,
  "From above, two large hollows and a line of two smaller marks.",
);
const ho = frame(
  group("w10"),
  2,
  "Low side view. Two small depressions lead to much longer ones on the right.",
);
const hw = frame(
  group("w10"),
  3,
  "A trail travels between brush and spruce branches.",
);
const st = frame(
  group("w11"),
  1,
  "A close pair falls between and below two longer, widely spaced hollows.",
);
const so = frame(
  group("w11"),
  2,
  "An oblique view of two small marks and a much wider pair.",
);
const sw = frame(
  group("w11"),
  3,
  "Compact groups repeat uphill to a spruce trunk.",
);
const dt = frame(
  group("w12"),
  1,
  "Two long, tapered recesses separated by a thin ridge of snow.",
);
const dSide = frame(
  group("w12"),
  2,
  "Side lighting reveals two narrow lobes pressed into the snow.",
);
const dw = frame(
  group("w12"),
  3,
  "Small divided marks cross patches of shade.",
);

const H: Visitor = {
  label: "Hare",
  portrait: hare,
  sign: "Small pair staggered",
  hint: "Look for two little marks one behind the other.",
  why: "The smaller front prints follow one another behind the large leading pair.",
  choices: [h, ht, ho, hw],
};
const S: Visitor = {
  label: "Squirrel",
  portrait: squirrel,
  sign: "Small pair level",
  hint: "Compare the little prints across the trail.",
  why: "The little front prints sit close together across the trail behind a wide pair.",
  choices: [s, st, so, sw],
};
const D: Visitor = {
  label: "Deer",
  portrait: deer,
  sign: "Two halves of one hoof",
  hint: "Find a pair that comes to a point together.",
  why: "The ridge divides a single hoof impression into two tapering halves.",
  choices: [dt, dSide, dw],
};
const cast = [H, S, D];
const mark = (photo: Photo, visitor: Visitor, x: number, y: number) =>
  trace(cast, {
    title: "What came first?",
    photo,
    task: "Tap once between the two smaller front prints. The pair gets one pin. Which animal left them?",
    clue: "The long hind feet swung past the feet that touched down first.",
    marks: [{ visitor, areas: [[x, y, 19, 24]] }],
    decoys: [
      [33, 23, 10, 9],
      [70, 24, 10, 9],
      [84, 76, 8, 8],
    ],
  });
const long = (photo: Photo, visitor: Visitor) =>
  trace(cast, {
    title: "Connect the steps",
    photo,
    task: visitor === H
      ? "Follow the four groups up the snow. Tap once in the middle of the bottom group and once in the top group near the branches. Skip the two groups between them. Choose the same animal and clue for both pins."
      : "Follow the five pairs from bottom left to top right. Tap once between the two marks in the bottom pair, then once between the marks in the top pair. Skip the three pairs in between. Choose the same animal and clue for both pins.",
    clue: "Start in the foreground. Zoom in, compare one group with the next and skip the middle.",
    marks: [
      {
        visitor,
        areas:
          visitor === H
            ? [
                [35, 82, 12, 17],
                [71, 11, 11, 11],
              ]
            : [
                [20, 77, 12, 13],
                [83, 5, 10, 6],
              ],
      },
    ],
    decoys: [
      [47, 51, 8, 10],
      [71, 60, 8, 9],
      [13, 23, 10, 8],
    ],
  });

const a = trace(cast, {
  title: "Two travelers at the crossing",
  photo: image(
    "w20",
    "Two slanting routes meet in the middle of a snowy field.",
  ),
  task: "Find both routes. Pin a complete group in each of the four corners. Match each pin to a visitor and an observation. Leave the scrambled center alone.",
  clue: "Compare the gap inside one hoof with the space between two large feet.",
  marks: [
    {
      visitor: D,
      areas: [
        [17, 76, 17, 23],
        [83, 17, 17, 17],
      ],
    },
    {
      visitor: H,
      areas: [
        [23, 13, 13, 13],
        [72, 78, 12, 17],
      ],
    },
  ],
  decoys: [
    [47, 42, 7, 8],
    [87, 45, 6, 10],
    [50, 71, 6, 6],
  ],
});
const b = trace(cast, {
  title: "Under the overhanging branch",
  photo: image(
    "w21",
    "Two lines of marks meet in spruce shadows. A twig sticks up at the left.",
  ),
  task: "Use four pins. Mark the outermost complete steps at left and right. Then mark a four-print group above and one below the crossing. Match each to its maker and evidence.",
  clue: "Follow one line across the snow. Then compare the spacing of the smaller impressions along the other.",
  marks: [
    {
      visitor: D,
      areas: [
        [9, 47, 9, 10],
        [95, 51, 5, 9],
      ],
    },
    {
      visitor: S,
      areas: [
        [47, 19, 9, 19],
        [47, 75, 9, 24],
      ],
    },
  ],
  decoys: [
    [35, 49, 5, 6],
    [64, 54, 5, 5],
    [24, 10, 5, 7],
  ],
});

const side = image(
  "w13",
  "Two sizes of grouped tracks in a clearing after a light flurry.",
);
const compare = (high: boolean) =>
  trace(cast, {
    title: high ? "The two upper landings" : "One large, one small",
    photo: side,
    task: high
      ? "Pin the topmost complete group on each side. Give each visitor a name and evidence."
      : "Find a complete large bound near the center and the lowest small group at right. Mark both, then match them.",
    clue: "Look across each smaller pair. One sits like two eyes. The other lines up nose to tail.",
    marks: [
      { visitor: H, areas: high ? [[18, 27, 10, 23]] : [[39, 44, 9, 24]] },
      { visitor: S, areas: high ? [[68, 8, 8, 8]] : [[77, 90, 10, 10]] },
    ],
    decoys: [
      [58, 38, 6, 5],
      [69, 71, 4, 9],
      [11, 64, 5, 8],
    ],
  });
const drift = (first: boolean) =>
  trace(cast, {
    title: "A dusting in the gap",
    photo: first
      ? image(
          "w22",
          "Two groups separated by drifted snow. A shallow disturbance at right.",
        )
      : image(
          "w23",
          "Two clusters in shadow. A small depression near the bare branch.",
        ),
    task: first
      ? "Place three pins. Tap once in the group at upper left, once in the group at lower left, then once in the lone dent on the right. Decide what each pin shows."
      : "Place three pins. Tap once in the group near the bottom center, once in the group at upper right, then once in the lone dent below the branch on the left. Decide what each pin shows.",
    clue: "Two groups share a pattern. Does the lonely depression keep enough detail to compare?",
    marks: first
      ? [
          {
            visitor: S,
            areas: [
              [25, 17, 11, 14],
              [20, 80, 10, 16],
            ],
          },
        ]
      : [
          {
            visitor: H,
            areas: [
              [51, 77, 10, 20],
              [87, 14, 9, 13],
            ],
          },
        ],
    unknown: {
      area: first ? [85, 45, 9, 9] : [13, 45, 8, 9],
      why: "A shallow dent has no diagnostic pair and no repeated group.",
    },
    decoys: [
      [46, 45, 6, 7],
      [76, 75, 7, 8],
      [15, 7, 2, 3],
    ],
  });

export const winter: Walk = {
  id: "winter",
  biome: "Winter",
  title: "Who crossed the clearing?",
  place: "Acadia, Maine",
  season: "January",
  opening: image(
    "w00",
    "A red squirrel clings to a spruce. A white hare rests by bare stems and a doe stands in the clearing.",
  ),
  intro:
    "It snowed while you slept. A spruce rustles. A white shape by the brush grows ears. Meet the three neighbors who left clues in the clearing.",
  residents: [
    resident({
      name: "Snowshoe hare",
      latin: "Lepus americanus",
      position: [38, 54],
      portrait: hare,
      detail:
        "Follow the outline of the ears. Even when this hare wears a white winter coat, the tips stay dark. The huge fur-covered hind feet spread its weight on snow.",
      fact: "When the leaves are gone, a hare can nibble buds and twigs. Look for dense brush where it can feed under cover.",
      movement: [
        "Leapfrog in the snow",
        moving("w10", "A white hare in midair, hind legs outstretched."),
        "Watch those long back legs. When the hare lands, its front feet touch first. Then the hind feet swing past them and land farther ahead.",
      ],
      print: [
        "Four prints, one bound",
        h,
        "The broad prints at the top came from the two hind feet. Below them the little forefeet touched down one behind the other. Read this bound toward the top.",
      ],
      angle: [
        ho,
        "From this low angle the broad hollows almost overlap. Two small dents trail them on the left. Look at the spacing along the route.",
      ],
      trail: [
        "The long jump",
        hw,
        "The trail runs away from you. Start with the nearest four marks and look for the next group. The blank stretch between groups is the part spent in the air.",
      ],
    }),
    resident({
      name: "American red squirrel",
      latin: "Tamiasciurus hudsonicus",
      position: [14, 35],
      portrait: squirrel,
      detail:
        "That tiny head has a pale eye ring and a rusty cap. A red squirrel spends time on the ground as well as in the branches.",
      fact: "Red squirrels store cones for later. A heap of loose scales can be the remains of many pine-seed meals.",
      movement: [
        "A spring between trees",
        moving("w11", "A small squirrel stretches out during a low leap."),
        "A squirrel can also bring its hind feet past the front ones. That makes the big leading pair a poor clue for telling our two leapers apart.",
      ],
      print: [
        "Two neighbors",
        st,
        "Compare the smaller impressions below the big ones. Here they are close and almost level across the trail. The larger feet landed well apart.",
      ],
      angle: [
        so,
        "Find the two small marks on the left. Now look across the line of travel. The pair stays close even as the larger prints spread apart.",
      ],
      trail: [
        "Up the trunk",
        sw,
        "Little groups lead toward the tree. When a trail reaches bark and disappears, look up. That is one possible exit. A single landing cannot tell you which species of squirrel passed.",
      ],
    }),
    resident({
      name: "White-tailed deer",
      latin: "Odocoileus virginianus",
      position: [81, 29],
      portrait: deer,
      detail:
        "Look for the big ears, slim legs and brownish gray coat of this doe. When a white-tailed deer lifts its tail, the white underside can flash a warning.",
      fact: "One foot has two main weight-bearing toes. Both can leave marks each time the animal takes a step.",
      movement: [
        "Walking the edge",
        moving("w12", "A doe walking across snowy ground with one leg raised."),
        "Follow a leg to the ground. A walking deer plants one hoof at a time. A back foot can land close to an earlier front print.",
      ],
      print: [
        "One foot or two?",
        dt,
        "Look at the thin ridge of snow down the middle. Those two halves belong to one hoof. The tapered tips point up in this example.",
      ],
      angle: [
        dSide,
        "Low light picks out the narrow divider. The ends meeting on the right are the tips. Overlapping steps can make a messier shape.",
      ],
      trail: [
        "Through the stripes of shade",
        dw,
        "The path runs from lower left to upper right. Compare a print in shade with one in sunlight. The narrow split repeats even when the brightness changes.",
      ],
    }),
  ],
  comparisons: [
    {
      title: "Which little pair?",
      photo: ht,
      body: "First, the hare. Its small marks follow each other. Compare the arrangement, because two separate close-ups may show the prints at different scales.",
      alternate: {
        photo: s,
        label: "Compare the squirrel",
        body: "The smaller marks are neighbors across the trail. The little pair tells these two examples apart. The long hind feet lead in both.",
      },
    },
    {
      title: "A track can lose its edges",
      photo: wild,
      body: "Here is a real snowshoe hare trail photographed at Yellowstone. The hollows are rough and the front pair is offset. Real snow changes what survives.",
      alternate: {
        photo: hollow,
        label: "See a distant trail",
        body: "This documented hare trail in Alaska looks like a line of holes. The photographer supplied the identification. From this view alone I would leave the maker open.",
      },
      detail:
        "A clear example teaches a pattern. A hard field reading asks how much of it is still there.",
    },
  ],
  bank: collection(cast),
  hunts: ["find", "pair", "odd"],
  practice: [
    [mark(h, H, 50, 73), mark(s, S, 50, 71)],
    [long(hw, H), long(dw, D)],
    [compare(true), compare(false)],
  ],
  exams: [
    [a, drift(true)],
    [b, drift(false)],
  ],
  takeaway:
    "You followed tracks through the snow and learned when a mark loses its meaning. On the Atlantic shore, a single wave can do that in seconds.",
  references: [
    [
      "Acadia National Park · mammals",
      "https://www.nps.gov/acad/learn/nature/mammals.htm",
    ],
    [
      "National Park Service · bounding patterns",
      "https://www.nps.gov/places/patterns-in-the-snow-exhibit.htm",
    ],
    [
      "Great Divide Trail Association · comparing tracks",
      "https://greatdividetrail.com/identifying-tracks-in-the-snow/",
    ],
    [
      "Maine · white-tailed deer",
      "https://www.maine.gov/ifw/wildlife-park/wildlife/white-tailed-deer",
    ],
    ["USFWS · hare photograph", "https://www.fws.gov/media/snowshoe-hare-0"],
    [
      "USFWS · red squirrel photograph",
      "https://www.fws.gov/media/red-squirrel-snow",
    ],
    ["USFWS · Alaska trail", "https://www.fws.gov/media/snowshoe-hare-tracks"],
  ],
};
