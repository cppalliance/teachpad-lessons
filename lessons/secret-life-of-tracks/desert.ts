import { collection, frame, image, resident, trace } from "./fieldbook";
import type { Visitor } from "./fieldbook";
import type { Area, Investigation, Walk } from "./model";

const bird = image(
  "d01",
  "A long-tailed bird with a raised crest and white streaks on brown feathers.",
);
const fox = image(
  "d02",
  "A small gray and tan fox on red rocks, sunlight shining through its ears.",
);
const rat = image(
  "d03",
  "A round-eyed rodent on stony ground. A striped tail ends in a dark tuft.",
);

const fieldBird = image(
  "d04",
  "A row of short, splayed impressions in rippled white sand.",
);
const fieldPaws = image(
  "d05",
  "Two rounded depressions with deep dark marks along one edge.",
);
const fieldRat = image(
  "d06",
  "Two faint long impressions and a cluster of smaller pits in very pale sand.",
);
const ripples = image(
  "d07",
  "Lines of low ripples across white dunes below a dark bank of clouds.",
);
const fieldPair = image(
  "d08",
  "Two long impressions and smaller marks in brown sand beside a person’s hand.",
);

const birdSheet = image("d10", "A roadrunner and its tracks on gypsum sand.");
const foxSheet = image("d11", "A kit fox and paw prints in the dunes.");
const ratSheet = image("d12", "A kangaroo rat and its tracks on pale sand.");

const birdPrint = frame(
  birdSheet,
  1,
  "Four narrow grooves extend from a single spot in two opposing pairs.",
);
const birdSide = frame(
  birdSheet,
  2,
  "A low view of two pairs of grooves meeting at a shallow hollow.",
);
const birdTrail = frame(
  birdSheet,
  3,
  "Four splayed prints cut diagonally across a patch of rippled sand.",
);
const paw = frame(
  foxSheet,
  1,
  "Four smaller toe marks cluster around a much broader impression.",
);
const pawSide = frame(
  foxSheet,
  2,
  "A low angle on a group of rounded dents edged with loose grains.",
);
const pawTrail = frame(
  foxSheet,
  3,
  "A line of compact clusters crosses the sand.",
);
const pair = frame(
  ratSheet,
  1,
  "Two long narrow marks separated by a strip of sand.",
);
const pairSide = frame(
  ratSheet,
  2,
  "Two long impressions above two little dents. A thin groove cuts through the middle.",
);
const pairTrail = frame(
  ratSheet,
  3,
  "Several pairs of small narrow marks with gaps between pairs.",
);

const runner: Visitor = {
  label: "Two-and-two bird",
  portrait: bird,
  sign: "Two toes each way on one foot",
  hint: "Follow the grooves in from both ends. How many places do they meet?",
  why: "Two toe marks point each way from one foot. Our roadrunner fits this pattern. The print can be easier to recognize than the direction of travel.",
  choices: [birdPrint, birdSide, birdTrail],
};
const canid: Visitor = {
  label: "Small canid",
  portrait: fox,
  sign: "Toe cluster beside a broad pad",
  hint: "Look for a wide dent behind a cluster of smaller ones.",
  why: "The toe marks cluster around one main pad. A kit fox fits this paw shape, and so could a small dog.",
  choices: [paw, pawSide, pawTrail],
};
const hopper: Visitor = {
  label: "Bounding rodent",
  portrait: rat,
  sign: "Two separate long foot marks",
  hint: "Look for a strip of sand between two longer impressions that belong together.",
  why: "Each back foot can leave a narrow mark of its own. The paired landing fits a hopping rodent such as a kangaroo rat.",
  choices: [pair, pairSide, pairTrail],
};
const cast = [runner, canid, hopper];

const pinBird = trace(cast, {
  title: "Where do the toes meet?",
  photo: birdPrint,
  task: "Put one pin where all four grooves come together. Match the mark to a visitor and choose the best observation.",
  clue: "Start at the end of each groove. Follow it back to the same little patch of sand.",
  marks: [{ visitor: runner, areas: [[46, 52, 10, 12]] }],
  decoys: [
    [46, 13, 4, 5],
    [72, 25, 4, 5],
    [26, 73, 4, 5],
  ],
});
const pinPaw = trace(cast, {
  title: "The largest pad",
  photo: paw,
  task: "One foot pressed several dents into the sand. Pin its biggest pad and give the visitor and the feature that fits.",
  clue: "Find the four small toe dents first. Look just behind them for a larger hollow.",
  marks: [{ visitor: canid, areas: [[52, 67, 11, 12]] }],
  decoys: [
    [37, 47, 4, 5],
    [57, 35, 4, 5],
    [62, 52, 4, 4],
  ],
});

const separateFeet = trace(cast, {
  title: "A landing next to a hand",
  photo: fieldPair,
  task: "Find the two longer prints. Put a pin on each one, then use the same visitor and observation for both. The hand gives you a sense of size.",
  clue: "Look just right of the fingers. Count each long impression as one foot, even where several toes left little tips.",
  marks: [
    {
      visitor: hopper,
      areas: [
        [50, 27, 10, 6],
        [56, 44, 11, 6],
      ],
      explain:
        "Those are two individual hind feet. Zoom in on the upper one to find several toe marks at its left end. Together the long prints can make one landing.",
    },
  ],
  decoys: [
    [32, 33, 4, 3],
    [32, 41, 4, 3],
    [74, 19, 5, 5],
  ],
});
const doublePaw = trace(cast, {
  title: "A pair of what?",
  photo: fieldPaws,
  task: "Two prints lie side by side. Pin the center of each print. Decide what made them and which feature repeats.",
  clue: "Count the little pits along the upper edge of one hollow. Look for a wider patch in the sand behind that row.",
  marks: [
    {
      visitor: canid,
      areas: [
        [33, 46, 9, 13],
        [57, 54, 9, 13],
      ],
      explain:
        "Each oval has its own cluster of toe marks above the broad pad. Those are two paw prints. Being beside each other doesn’t turn them into a rodent’s hop.",
    },
  ],
  decoys: [
    [46, 33, 3, 4],
    [79, 67, 4, 6],
    [21, 34, 3, 5],
  ],
});

const paths = image(
  "d13",
  "Two trails among low shrubs. One bends around a spiky plant.",
);
function compare(top: boolean): Investigation {
  return trace(cast, {
    title: top ? "Either side of the yucca" : "Across the ripples",
    photo: paths,
    task: top
      ? "Use the two trails beside the spiky plant. Pin the highest complete mark on each path. Use one pin for a whole landing, then match each pin to a visitor and observation."
      : "Compare the two trails at the bottom of the photo. Pin the lowest complete step or landing on each path. Match both to their visitors and clues.",
    clue: "Try zooming in. Does the sand stay smooth between two separate feet, or do all the grooves meet?",
    marks: [
      { visitor: hopper, areas: top ? [[11, 14, 5, 6]] : [[30, 87, 6, 7]] },
      { visitor: runner, areas: top ? [[87, 14, 6, 10]] : [[58, 76, 8, 12]] },
    ],
    decoys: [
      [25, 39, 4, 5],
      [72, 31, 5, 6],
      [48, 57, 6, 6],
    ],
  });
}

const birdCrossing = trace(cast, {
  title: "Where the routes meet",
  photo: image("d20", "Two paths intersect left of center on rippled sand."),
  task: "Make four pins. In the horizontal row, mark the far left and far right prints. In the other row, pin the highest print and the second print from the bottom. Count the cut-off print at the bottom edge as one. Match each pin to a visitor and feature.",
  clue: "Compare the toe marks at opposite ends of each row. Where do you see one wide pad? Where do the grooves meet?",
  marks: [
    {
      visitor: canid,
      areas: [
        [12, 49, 7, 8],
        [89, 48, 7, 8],
      ],
    },
    {
      visitor: runner,
      areas: [
        [24, 12, 7, 11],
        [23, 78, 7, 10],
      ],
    },
  ],
  decoys: [
    [24, 56, 6, 7],
    [52, 48, 5, 7],
    [70, 23, 6, 6],
    [33, 73, 4, 5],
  ],
});

const ratCrossing = trace(cast, {
  title: "Where the trails trade sides",
  photo: image(
    "d21",
    "Two diagonal trails meet in a patch of alternating light and shade.",
  ),
  task: "Place four pins, one at the end of each trail nearest each corner. Use one pin for a whole landing. Follow each route across the crossing and give each pin a visitor and a clue.",
  clue: "Find the gap between feet in a paired landing. Compare that with the group of small toes around a pad.",
  marks: [
    {
      visitor: canid,
      areas: [
        [11, 83, 7, 8],
        [89, 15, 7, 7],
      ],
    },
    {
      visitor: hopper,
      areas: [
        [21, 10, 5, 6],
        [77, 94, 6, 6],
      ],
    },
  ],
  decoys: [
    [53, 46, 5, 6],
    [41, 39, 4, 5],
    [58, 66, 4, 4],
    [31, 63, 5, 5],
  ],
});

const ratDrift = trace(cast, {
  title: "Where the wind cut in",
  photo: image(
    "d22",
    "A strip of drifting sand cuts through small marks on the right. A loose husk lies at the left.",
  ),
  task: "Pin the two whole landings closest to the drift, one just above it and one just below it. Pin the separate dent next to the husk on the left. Decide what each pin supports.",
  clue: "Look at the gap inside a landing and how far apart the landings sit. Check the lone dent for the same parts.",
  marks: [
    {
      visitor: hopper,
      areas: [
        [76, 36, 6, 6],
        [77, 65, 7, 7],
      ],
      explain:
        "The two narrow foot marks reappear together across the drift. Their spacing and position fit a continuation of the same hopping route.",
    },
  ],
  unknown: {
    area: [11, 59, 5, 6],
    why: "One soft hollow by a husk has no matching foot or readable toe pattern. The husk alone cannot identify a seed eater.",
  },
  decoys: [
    [80, 22, 4, 5],
    [72, 85, 5, 6],
    [76, 50, 5, 6],
    [41, 45, 4, 4],
  ],
});

const birdDrift = trace(cast, {
  title: "Beyond the drift",
  photo: image(
    "d23",
    "A thin trail at left fades across smooth sand. A separate hollow lies below grass at right.",
  ),
  task: "Pin the highest and lowest complete footprints on either side of the smooth band. Add one pin in the separate hollow at lower right. Match each pin to the strongest reading you can support.",
  clue: "Look for a place where the toes meet in each clear print. Does the hollow near the grass have the same structure?",
  marks: [
    {
      visitor: runner,
      areas: [
        [11, 8, 5, 7],
        [21, 86, 6, 8],
      ],
      explain:
        "Two toe marks point each way from one foot. The repeated junctions and the line of steps on either side of the drift let us follow a possible route.",
    },
  ],
  unknown: {
    area: [86, 84, 7, 6],
    why: "The hollow has a clear edge but no toe pattern, paired feet or repeating steps. Its maker is still a mystery.",
  },
  decoys: [
    [16, 35, 4, 5],
    [19, 53, 4, 5],
    [45, 32, 4, 4],
    [66, 76, 4, 4],
  ],
});

function bearing(twoPrints: boolean): Investigation {
  const label = "Either way is possible";
  const reason = "A sequence showing this bird take its next step here";
  const center: Area = twoPrints ? [71, 59, 9, 8] : [50, 51, 8, 10];
  return {
    title: "Coming or going?",
    photo: twoPrints
      ? image("d25", "Two prints on sloping sand below a tuft of grass.")
      : image(
          "d24",
          "One footprint surrounded by pale sand with dry stems at the edge.",
        ),
    task:
      (twoPrints
        ? "Pin the toe junction in the print on the right."
        : "Pin the place where the four toes meet.") +
      " Can you tell which way the bird was heading? Choose the strongest claim these marks support, then ask for evidence that could settle the question.",
    clue: "Compare the toe pairs on opposite sides of the pin. What could show which end the bird reached first?",
    options: [
      { label: twoPrints ? "Toward the left" : "Toward the top" },
      { label: twoPrints ? "Toward the right" : "Toward the bottom" },
      { label },
    ],
    reasonPrompt: "What would settle this?",
    reasons: [
      reason,
      "A sharper print of another bird nearby",
      "The direction the wind was blowing",
      "A ruler showing how long this print is",
    ],
    targets: [
      {
        label,
        reason,
        areas: [center],
        explain:
          "Two toes point each way. Neither end of this print clearly shows which pair led. Seeing this same bird take its next step here would reveal the direction of travel.",
      },
    ],
    decoys: twoPrints
      ? [
          [22, 41, 6, 6],
          [62, 67, 4, 4],
          [84, 63, 4, 4],
        ]
      : [
          [34, 35, 5, 5],
          [64, 70, 5, 5],
          [63, 27, 5, 5],
        ],
  };
}

export const desert: Walk = {
  id: "desert",
  biome: "Desert",
  title: "Which way did the bird go?",
  place: "White Sands, New Mexico",
  season: "September",
  opening: image(
    "d00",
    "Three visitors among tufts of grass at the edge of pale dunes.",
  ),
  intro:
    "It looks like snow again. Look closer. That white hill is made of tiny grains of gypsum. Last night a little traveler came out for seeds. This morning a bird ran by. Now the wind is moving the ground under their feet. We put three separate sightings together so you can meet the day and night crews at once.",
  residents: [
    resident({
      name: "Greater roadrunner",
      latin: "Geococcyx californianus",
      position: [23, 30],
      portrait: bird,
      detail:
        "Look below the open beak for streaks of white among brown feathers. Follow the bird’s back to that long tail. The shaggy feathers on top of its head can stand up or lie flat.",
      fact: "New Mexico’s state bird belongs to the cuckoo family. It can fly short distances, but it often hunts on foot. It can even catch a scorpion.",
      movement: [
        "A bird in a hurry",
        frame(
          birdSheet,
          0,
          "One long leg reaches out while the other trails behind.",
        ),
        "Follow one leg down to the sand. Remember the plover at the beach? Its three long toes made a fan. A roadrunner has two toes pointing forward and two pointing back. Try to picture the mark one step will make.",
      ],
      print: [
        "One foot points both ways",
        birdPrint,
        "Trace two narrow grooves inward from one end of the print. Now start at the opposite end. Two more grooves lead toward the same center. All four came from one foot.",
      ],
      angle: [
        birdSide,
        "Here’s another example, much closer to sand level. Start at the middle and follow each groove out. Where the edges crumble, it gets harder to tell which pair of toes faced forward.",
      ],
      trail: [
        "A trail with two beginnings",
        birdTrail,
        "Start at the lower left and follow four prints to the upper right. Now try it backward. Both readings can fit when the toe pairs look alike. A sequence of photos showing the bird take its next step on this very trail could settle the question.",
      ],
    }),
    resident({
      name: "Kit fox",
      latin: "Vulpes macrotis",
      position: [82, 23],
      portrait: fox,
      detail:
        "Sun shines through the fox’s ears in this photograph from southern Utah. Picture the fox listening for a rustle in the grass. At White Sands, this small member of the dog family usually goes hunting after sunset.",
      fact: "Those ears do two jobs. They help the fox hear prey and let heat escape from its body.",
      movement: [
        "Fur between the toes",
        frame(foxSheet, 0, "A small fox steps over a low ridge of white sand."),
        "Look under the fox’s chin for the next paw to reach the sand. Thick fur between the pads helps the fox grip loose ground. Imagine lifting that furry paw and watching a few grains tumble back in.",
      ],
      print: [
        "Count the pads",
        paw,
        "Find the broad dent made by the main pad. Count the smaller toe marks just beyond it. Four toes and a larger pad can make a compact oval.",
      ],
      angle: [
        pawSide,
        "Try another paw from low down. Look for the little toe dents first, then the pad behind them. A tiny point beyond a toe can be a claw mark. Count the toe just once.",
      ],
      trail: [
        "A fox or somebody’s dog?",
        pawTrail,
        "Start at the lower left. Skip a paw and look for the next one among the ripples. Compare the shape of the toe cluster and the pad. This trail fits a small canid, a member of the dog family. A kit fox is one possibility. A little dog could fool us here.",
      ],
    }),
    resident({
      name: "Merriam’s kangaroo rat",
      latin: "Dipodomys merriami",
      position: [44, 61],
      portrait: rat,
      detail:
        "Look at the bright eye and follow the stripe along the tail to its dark brush. This photograph comes from Nevada. Merriam’s kangaroo rats live at White Sands too. Watch what those oversized back feet can do.",
      fact: "A kangaroo rat has two fur-lined pockets outside its cheeks. It can fill them with seeds and carry dinner back to its burrow.",
      movement: [
        "A pocketful of seeds",
        frame(
          ratSheet,
          0,
          "A small rodent springs above the sand, long tail extended.",
        ),
        "Look for two little paws near the chest. When a kangaroo rat hops, the long back feet do the work. The front feet can stay off the sand for the whole hop.",
      ],
      print: [
        "Two feet touch down",
        pair,
        "Find the two longer hollows and look at the sand between them. Each back foot leaves its own impression. When a kangaroo rat slows down to feed, the little front feet can touch down too.",
      ],
      angle: [
        pairSide,
        "In this second example, find two little dents below the long pair. Check the thin groove between them. A tail can brush a thin line into the sand. Grass blowing in the wind can scratch a line too. Check the feet before you trust a scratch.",
      ],
      trail: [
        "Two, space, two",
        pairTrail,
        "Find a pair, cross the open sand and find the next pair. Each pair marks one landing. That rhythm fits a bounding rodent. A kangaroo rat is a good candidate. The marks leave open which kind.",
      ],
    }),
  ],

  comparisons: [
    {
      title: "The wind was here too",
      photo: ripples,
      body: "At White Sands, the wind can draw hundreds of little ridges in the gypsum. I can follow one ridge for a long way. Its neighbors run alongside it. Where would I look for a footstep?",
      alternate: {
        label: "Look for interruptions",
        photo: fieldBird,
        body: "Look across the middle. A row of dents cuts through the ripples. Enlarge the second print from the right. The toe marks look short and chunky. The park identifies these as roadrunner tracks. The repeated patches help me follow them across the ridges.",
      },
      detail:
        "If a little drift buries one step, look on the other side. Does the same shape return where you’d expect the next step?",
    },
    {
      title: "Two dark clusters",
      photo: fieldPaws,
      body: "The park identifies these as kit fox prints. The two deep marks at the top of the left print caught my eye. I nearly called them a pair of feet. Then I spotted two more small dents and one soft hollow behind all four. That whole cluster is one paw.",
      alternate: {
        label: "Compare a pair of feet",
        photo: fieldPair,
        body: "Now look just to the right of the fingers in this photograph from Texas. The two longer impressions have toe tips of their own, clearest on the upper one. Here we really do have two feet. The observer recorded Merriam’s kangaroo rat. Smaller marks sit closer to the fingers.",
      },
    },
    {
      title: "A different kangaroo rat",
      photo: fieldRat,
      body: "Find two faint, parallel hollows just left of center. Zoom in until the edges come into view. White Sands labels this example as a banner-tailed kangaroo rat, a different species from the one on our card.",
      alternate: {
        label: "Compare the sharper prints",
        photo: fieldPair,
        body: "I can compare the two long impressions here with the pale marks on the dunes. The observers gave us the species names. From the paired marks alone, I’d leave the exact species open.",
      },
      detail:
        "In the next scenes choose the group that fits the marks. The portrait gives one possible visitor.",
    },
  ],

  bank: collection(cast),
  hunts: ["match", "odd", "pair", "find"],
  practice: [
    [pinBird, pinPaw],
    [separateFeet, doublePaw],
    [compare(true), compare(false)],
  ],
  exams: [
    [birdCrossing, ratDrift, bearing(false)],
    [ratCrossing, birdDrift, bearing(true)],
  ],
  takeaway:
    "You can follow a route and still be unsure which way the traveler went. Our next walk leads into the Virginia woods, where fallen leaves hide whole steps. A loose feather and a pile of droppings give us two new kinds of evidence.",
  references: [
    [
      "White Sands National Park · gypsum sand and ripples",
      "https://www.nps.gov/places/cool-to-the-touch.htm",
    ],
    [
      "White Sands National Park · wind marks",
      "https://www.nps.gov/whsa/planyourvisit/photography.htm",
    ],
    [
      "White Sands National Park · greater roadrunner",
      "https://www.nps.gov/whsa/learn/nature/roadrunner.htm",
    ],
    [
      "Texas Parks and Wildlife · which way did the bird go?",
      "https://tpwd.texas.gov/publications/nonpwdpubs/introducing_birds/roadrunners/",
    ],
    [
      "White Sands National Park · mammals of the dunes",
      "https://www.nps.gov/whsa/learn/nature/mammals.htm",
    ],
    [
      "White Sands National Park · kit fox",
      "https://www.nps.gov/whsa/learn/nature/kit-fox.htm",
    ],
    [
      "White Sands National Park · kangaroo rats",
      "https://www.nps.gov/whsa/learn/nature/kangaroo-rats.htm",
    ],
    [
      "White Sands National Park · track comparisons",
      "https://www.nps.gov/whsa/learn/nature/wildlife-tracks.htm",
    ],
    [
      "White Sands National Park · photographs of local tracks",
      "https://www.nps.gov/whsa/learn/nature/common-tracks-and-scat.htm",
    ],
    [
      "iNaturalist · Merriam’s kangaroo rat in Nevada",
      "https://www.inaturalist.org/observations/420129993",
    ],
    [
      "iNaturalist · Merriam’s kangaroo rat tracks",
      "https://www.inaturalist.org/observations/300695845",
    ],
    [
      "California Department of Pesticide Regulation · paw prints of the San Joaquin kit fox",
      "https://www.cdpr.ca.gov/wp-content/uploads/2025/01/san_joaquin_kit_fox_tracks.pdf#page=1",
    ],
    [
      "California Department of Pesticide Regulation · kangaroo rat footprints",
      "https://www.cdpr.ca.gov/wp-content/uploads/2025/01/kangaroo_rats_tracks.pdf#page=1",
    ],
  ],
};
