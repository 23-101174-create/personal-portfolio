const gouna = {
  goals: [
    "Give El Gouna one mark people can spot from far away, built around the arch shape.",
    "Keep the same arch and warm colours on everything, from a small cap to a big billboard.",
    "Show how the identity looks in real places, not only on a blank page.",
  ],
  audience: "Visitors coming to El Gouna and the people who live and work there.",
  role: "I designed the El Gouna pieces you see here and placed them on the cap, billboard and poster mockups.",
  concept: [
    [
      "The arch",
      "The logo is an arch with a blue window in the middle, a simple shape that works big or small.",
    ],
    [
      "Warm and calm",
      "Sandy browns and soft orange sit next to the sea blue, so the brand feels like the town.",
    ],
    [
      "Out in the world",
      "Each piece shows the brand somewhere real: on a cap, on a street billboard and framed on a wall.",
    ],
  ],
};

const salon = {
  goals: [
    "Make a small print piece that still feels elegant and personal.",
    "Use the front and back of the card as two halves of the same brand.",
    "Keep the contact details easy to read at a glance.",
  ],
  audience: "Clients of the salon, the people who keep the card and call to book.",
  role: "I designed the business cards, the R monogram and the soft pink look, then showed them on mockups.",
  concept: [
    [
      "The R monogram",
      "A flowing script R carries the name on its own, so the back of the card needs nothing else.",
    ],
    ["Blush tones", "Two pinks and white keep it soft, which suits a beauty salon."],
    ["Clear details", "Phone, email, website and address each get an icon and their own line."],
  ],
};

const egypt = {
  goals: [
    "Make people want to visit Egypt before they read a single price.",
    "Guide visitors from exploring places to booking a trip.",
    "Add something playful that keeps people on the site a bit longer.",
  ],
  audience: "Tourists planning a trip to Egypt and looking for a tours company to book with.",
  role: "I designed the website pages: the home page, about, destinations, the name game, booking and contact.",
  concept: [
    ["Big places first", "Each page opens on a full photo of Egypt, so the country sells itself."],
    [
      "Destinations at a glance",
      "Taba, Al-Alamein, Aswan, Alexandria, the Pyramids and Luxor sit together as photo tiles.",
    ],
    [
      "A name in hieroglyphs",
      "Visitors can type their name and see it written in hieroglyphs, a small game that fits the topic.",
    ],
    [
      "One clear action",
      "The booking page keeps the same look but focuses on one thing: Book your trip now.",
    ],
  ],
};

const blender3d = (extra = []) => [["Software", "Blender"], ...extra];

const stories = {
  "el-gouna-cap": gouna,
  "el-gouna-billboard": gouna,
  "el-gouna-frame": gouna,
  "beauty-salon-business-cards": salon,
  "beauty-salon-card-mockup": salon,
  "egypt-wonders-tours": egypt,
  "book-your-trip": egypt,

  mimix: {
    goals: [
      "Give a sweet people already know a bolder, more playful look.",
      "Build one logo that works on wrappers, packs, posters and a bus.",
      "Tie everything together with a small set of colours and one display font.",
    ],
    role: "Everything in the brand manual is my work: the research, the logo and its variations, the colours, the type and every mockup.",
    concept: [
      [
        "A bubbly logo",
        "Round, puffy letters and a candy swirl make the name feel soft and chewy, like the toffee.",
      ],
      [
        "Four pinks and reds",
        "The palette goes from a pale blush to a strong red, so it stays sweet but still loud on a shelf.",
      ],
      [
        "Colour versions",
        "Blue, purple and green versions of the logo give each flavour or pack its own look.",
      ],
      [
        "Everywhere at once",
        "The same logo travels from the wrappers to a billboard, subway posters, a bus and giveaways.",
      ],
    ],
  },

  "little-geniuses-world": {
    goals: [
      "Make learning letters and numbers feel like playing a game.",
      "Give each screen one task, so a child always knows what to do.",
      "Use a friendly guide character to talk kids through the games.",
    ],
    audience: "Young children learning to spell and count, playing with a parent nearby.",
    role: "I designed the screens and the flow, from the welcome screen to choosing a game and the games themselves.",
    concept: [
      [
        "A fluffy guide",
        "A pink, fluffy character greets the player and explains what's next in a speech bubble.",
      ],
      [
        "Lockers for levels",
        "Games sit in colourful lockers, and the locked ones show a padlock, so progress is easy to read.",
      ],
      ["Big, tappable pieces", "Letter tiles and number buttons are large and spaced out for small fingers."],
    ],
  },

  "leo-game": {
    goals: [
      "Introduce Leo, the hero, with as little text as possible.",
      "Keep the controls to the minimum: settings and one arrow to move on.",
    ],
    audience: "Players of a casual, cartoon-style game.",
    role: "I designed the character screen: the layout, the name tag and the controls around Leo.",
    concept: [
      [
        "Hero in the spotlight",
        "Leo stands on a glowing ring in the centre, so the eye goes straight to him.",
      ],
      ["Night and magic", "A starry purple sky and a castle in the distance set the fantasy mood."],
      [
        "Only what's needed",
        "A name tag on top, settings in the corner and a next arrow on the side, nothing more.",
      ],
    ],
  },

  fruzzy: {
    goals: [
      "Turn picking an ice cream into something you build yourself.",
      "Lead visitors from the first screen straight to the flavours.",
      "Give the shop a story and a community, not only a menu.",
    ],
    audience:
      "Ice cream lovers ordering online, from kids picking toppings to parents buying for the family.",
    role: "I designed the website pages: the home page, the deals, the brand story and the community section.",
    concept: [
      [
        "Build your scoop",
        "The headline 'Build Your Magical Scoop!' and the Explore Flavors button make the main idea clear.",
      ],
      [
        "Berry red and pink",
        "A diagonal split of deep red and soft pink gives the page energy and matches the ice cream.",
      ],
      [
        "Fruit in the air",
        "Strawberries, blueberries and watermelon fly around the cone to show what goes into it.",
      ],
      [
        "More than a shop",
        "Pages like How Fruzzy Began and Be Part of the Fruzzy Family give the brand a voice.",
      ],
    ],
  },

  "tv-home-screen": {
    goals: [
      "Put what to watch next, what you watched and your apps on one screen.",
      "Make it easy to move around with a remote.",
    ],
    audience: "People watching movies and shows on a smart TV.",
    role: "I designed the home screen layout and how the rows of content sit together.",
    concept: [
      ["A featured hero", "One big movie fills the top with a single Learn More button."],
      [
        "Rows you can scan",
        "Recent picks sit in one row and streaming apps in another, each easy to move along.",
      ],
      [
        "Simple top bar",
        "Home, Movies and TV Shows, plus search and settings, are all you need to get around.",
      ],
    ],
  },

  "netflix-profiles": {
    goals: [
      "Make the profile screen feel less empty by showing what's on Netflix right now.",
      "Keep choosing or adding a profile as the first and clearest action.",
    ],
    audience: "Netflix viewers who share an account with family or friends.",
    role: "This is my own redesign of the screen: the layout, the profile column and the featured show behind it.",
    concept: [
      [
        "Profiles on the side",
        "Profiles stack in a column on the left, with a plus button to add a new one.",
      ],
      ["A show behind it", "A featured series fills the background with its genres and a Top 10 badge."],
    ],
  },

  spotify: {
    goals: [
      "Organise a busy music library so the right playlist is quick to find.",
      "Put the listener's own mixes and recent artists up front.",
    ],
    audience: "Spotify listeners on desktop.",
    role: "This is my own take on the Spotify desktop app: I designed the home and playlist screens.",
    concept: [
      ["A playlist hero", "The top of the page gives one playlist a big photo, its title and song count."],
      ["Mixes and recents", "Your top mixes and recently played artists sit in two clear rows underneath."],
      [
        "Familiar but mine",
        "The green upgrade button and dark theme keep it Spotify, while the layout is my own.",
      ],
    ],
  },

  "grills-and-casseroles": {
    goals: [
      "Let the food sell the restaurant from the first scroll.",
      "Make the menu, reviews and reservations easy to reach.",
      "Serve both English and Arabic speaking guests.",
    ],
    audience: "Hungry guests looking at the menu online, ordering or booking a table.",
    role: "I designed the website pages, including the menu and about us pages.",
    concept: [
      ["Food photography", "A close-up of grilled skewers fills the menu page and does most of the talking."],
      [
        "Everything in the bar",
        "Menu, reviews, gallery, reservations, kids menu, about and contact are all one click away.",
      ],
      [
        "Two languages",
        "An Arabic switch in the corner lets guests read the site in the language they prefer.",
      ],
    ],
  },

  "beauty-store": {
    goals: [
      "Make skincare feel warm and inviting, not clinical.",
      "Lead visitors to one action: Shop Now.",
      "Show offers and featured products without crowding the page.",
    ],
    audience: "People shopping for skincare online.",
    role: "I designed the landing page and the featured products section.",
    concept: [
      ["Rosy mood", "Roses, soft light and warm pink tones set a gentle, feminine feel."],
      [
        "One big promise",
        "'Glow like never before!' sits right in the middle with a single Shop Now button.",
      ],
      ["Short menu", "Products, Offers and Coupons are the only links, so shoppers don't get lost."],
    ],
  },

  "umm-kulthum": {
    goals: [
      "Celebrate Umm Kulthum in a way that feels like her era.",
      "Let visitors listen while they explore her story and songs.",
    ],
    audience: "Fans of Umm Kulthum and people curious about classic Egyptian music.",
    role: "I designed the tribute website: the collage style, the layout and the music player.",
    concept: [
      [
        "A vintage collage",
        "Old paper, vinyl records, a cassette and torn lyric notes make the page feel like a scrapbook.",
      ],
      ["Her words in Arabic", "Lines from her songs appear in Arabic on paper scraps around her photo."],
      [
        "Music on the page",
        "A play and pause button sits in the top bar so her voice can play in the background.",
      ],
    ],
  },

  "macan-restaurant": {
    goals: [
      "Give the restaurant a warm, evening dining mood online.",
      "Keep the menu and reservations easy to find.",
    ],
    audience: "Guests planning a dinner out and checking the menu before they book.",
    role: "I designed the restaurant website and its home page.",
    concept: [
      ["Dark and golden", "A dim dining room photo with gold text feels cosy and a bit fancy."],
      ["Logo in the middle", "The Macan logo sits in the centre of the menu bar, between the links."],
      [
        "A warm welcome",
        "'From Our Kitchen to Your Heart' and a short welcome note set the tone before you explore.",
      ],
    ],
  },

  "city-arcade": {
    goals: [
      "Help people find a home by location, type and budget right away.",
      "Show the kind of homes on offer with one strong photo.",
    ],
    audience: "People looking to buy or rent a property.",
    role: "I designed the real estate website's home page and its search.",
    concept: [
      ["Search first", "The search bar sits on top of the hero with three simple filters and one button."],
      ["A dream home", "A modern villa by the sea fills the screen to show the quality of the listings."],
      ["Light and clean", "Thin type and a sky blue background keep the page calm and open."],
    ],
  },

  "glass-perfume": {
    goals: [
      "Model a glass bottle and make the glass and liquid read as real.",
      "Present it like a product shot you could use in an ad.",
    ],
    role: "I modelled the bottle and cap, set up the glass and liquid materials and lit and rendered the scene in Blender.",
    concept: [
      [
        "Glass and liquid",
        "A clear glass body, pink perfume inside and a silver cap, each with its own material.",
      ],
      ["Product stage", "The bottle stands on a white block, the way products are shown in ads."],
      ["Outdoor setting", "A soft, out-of-focus field and houses behind it keep the focus on the bottle."],
    ],
    tools: ["blender"],
    facts: blender3d([["Blender version", "3.6"]]),
  },

  drone: {
    goals: [
      "Model a drone with all its main parts: body, arms, rotors and camera.",
      "Render it clearly so every part can be read.",
    ],
    role: "I modelled the drone, set up its materials and lit and rendered it in Blender.",
    concept: [
      ["Four arms, four rotors", "An X-shaped body with a rotor and blades at the end of each arm."],
      ["Camera underneath", "A square frame hangs below the body and holds the camera."],
      ["Simple studio", "A plain grey room puts all the attention on the black drone and its shape."],
    ],
    tools: ["blender"],
    facts: blender3d([["Blender version", "3.6"]]),
  },

  robot: {
    goals: [
      "Turn a flat 2D robot reference into a 3D character.",
      "Keep it cute and simple, with clean round shapes.",
    ],
    role: "I modelled the robot from the reference image, then set up its materials, lights and render in Blender.",
    concept: [
      ["From a reference", "The model started from a 2D robot illustration and was built up in 3D."],
      ["Round and friendly", "A big visor with two eyes, ear pieces and a rounded body make it feel cute."],
      ["Studio backdrop", "A white curved backdrop and soft shadow keep the render clean."],
    ],
    tools: ["blender"],
    facts: blender3d(),
  },

  spaceship: {
    goals: ["Model a spaceship with a smooth body, wings and engines."],
    role: "I modelled and rendered the spaceship in Blender.",
    concept: [
      ["Long wings", "Wide, thin wings with engines underneath give it a sleek shape."],
      ["Pink body", "A soft pink colour makes it playful instead of military."],
      ["Clean render", "A plain white background shows the full outline of the ship."],
    ],
    tools: ["blender"],
    facts: blender3d(),
  },

  "car-game": {
    goals: [
      "Model a car that can be used in a 3D car game.",
      "Render it from different angles to show the whole model.",
    ],
    role: "I modelled the car, set up its materials and lights and rendered it in Blender for the 3D car game.",
    concept: [
      ["Low-poly shape", "A simple, blocky body keeps the car light enough to use in a game."],
      ["Lights on", "The headlights glow and light up the floor in front of the car."],
      ["Four angles", "Front, three-quarter and side views show the full model."],
    ],
    tools: ["blender", "netlify"],
    facts: blender3d([["Blender version", "3.6"]]),
    links: [{ label: "Play the game", href: "https://3d-car-game-rawda.netlify.app" }],
  },

  "game-house": {
    goals: ["Build a low-poly house that is ready to use in a game.", "Show the model from every side."],
    role: "I modelled the house, set up its materials and lights and rendered it from seven angles in Blender.",
    concept: [
      ["Low poly, game-ready", "Simple shapes and few details keep the model light enough for a game."],
      ["A house on a deck", "The house sits on a raised wooden deck with a fence, stairs and a chimney."],
      ["Lit windows", "Warm light glows from the windows, so the house feels lived in."],
    ],
    tools: ["blender"],
    facts: blender3d(),
  },

  "exhibition-booth": {
    goals: [
      "Design and model a full exhibition booth for a luxury brand.",
      "Show the space from different angles and up close.",
    ],
    role: "I designed and modelled the booth and its furniture, set up materials and lights and rendered it in Blender.",
    concept: [
      ["Curved arches", "Two wooden arches frame the booth and make it stand out on a show floor."],
      ["A place to sit", "Lounge chairs and a small table invite visitors in, next to a reception desk."],
      ["The brand on show", "The LUXURY logo sits on the back wall and on the desk."],
      [
        "Depth of field",
        "A close-up render uses depth of field to focus on the table and blur the chairs behind.",
      ],
    ],
    tools: ["blender"],
    facts: blender3d([["Blender version", "3.6"]]),
  },
};

export default stories;
