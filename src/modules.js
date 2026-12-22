const systems = [
  [
    [
      "Solar panels",
      "Sunlight|PV cells|Inverter|AC power",
      "Panels produce direct current. An inverter converts it into electricity for the farm. Shade and roof orientation affect the yield.",
    ],
    [
      "Panneaux solaires",
      "Soleil|Cellules PV|Onduleur|Courant alternatif",
      "Les panneaux produisent du courant continu. Un onduleur le convertit pour la ferme. L’ombre et l’orientation du toit influencent le rendement.",
    ],
  ],
  [
    [
      "Hydroelectric",
      "River flow|Turbine|Generator|Power",
      "The current spins a submerged turbine connected to a generator. Seasonal flow and fish passage must be assessed before choosing a site.",
    ],
    [
      "Hydroélectricité",
      "Courant|Hydrolienne|Alternateur|Électricité",
      "Le courant entraîne une hydrolienne reliée à un alternateur. Le choix du site dépend du débit saisonnier et du passage des poissons.",
    ],
  ],
  [
    [
      "Wind turbines",
      "Wind|Rotor|Generator|Power",
      "Wind turns the blades and drives a generator. Measuring wind at hub height helps identify places sheltered by trees or buildings.",
    ],
    [
      "Éoliennes",
      "Vent|Rotor|Alternateur|Électricité",
      "Le vent fait tourner les pales et entraîne un alternateur. Les mesures à hauteur du moyeu révèlent les zones abritées par les arbres ou les bâtiments.",
    ],
  ],
  [
    [
      "Biogas",
      "Food waste|Digester|Biogas|Cooking",
      "A HomeBiogas digester produces cooking gas and digestate. Generating electricity would require enough gas, gas treatment and a separate compatible generator.",
      "Treated gas|Generator|Electricity",
    ],
    [
      "Biogaz",
      "Déchets alimentaires|Digesteur|Biogaz|Cuisson",
      "Un digesteur HomeBiogas produit du gaz de cuisson et du digestat. Pour produire de l’électricité, il faudrait assez de gaz, un traitement et un groupe électrogène compatible.",
      "Gaz traité|Groupe électrogène|Électricité",
    ],
  ],
];

// Marker centres in the three energy views, in percent.
const energy = {
  farm: [
    [48, 43],
    [34, 23],
    [76, 26],
    [63, 68],
  ],
  map: [
    [43, 24],
    [17, 47],
    [64, 21],
    [69, 66],
  ],
  still: [
    [39, 43],
    [17, 48],
    [29, 27],
    [54, 51],
  ],
};

export const positions = {
  energy,
  farm: {
    farm: [
      [78, 60],
      [31, 49],
      [60, 26],
    ],
    map: [
      [43, 35],
      [61, 18],
      [77, 39],
    ],
    still: [
      [51, 55],
      [64, 32],
      [80, 48],
    ],
  },
  culture: {
    farm: [
      [36, 33],
      [64, 48],
      [30, 66],
    ],
    map: [
      [39, 33],
      [57, 46],
      [25, 61],
    ],
    still: [
      [23, 45],
      [44, 56],
      [26, 69],
    ],
  },
  stay: {
    farm: [
      [77, 40],
      [50, 24],
      [57, 55],
      [27, 43],
    ],
    map: [
      [76, 44],
      [51, 30],
      [54, 59],
      [29, 40],
    ],
    still: [
      [80, 63],
      [60, 44],
      [60, 69],
      [35, 54],
    ],
  },
  cycle: {
    farm: [
      [50, 37],
      [68, 61],
      [32, 24],
    ],
    map: [
      [46, 38],
      [69, 53],
      [28, 59],
    ],
    still: [
      [46, 48],
      [68, 37],
      [26, 38],
    ],
  },
};

export const modules = {
  energy: systems,
  farm: [
    [
      [
        "Nursery",
        "Cuttings|Roots|Transplanting",
        "Mint and thyme start as cuttings. Once they develop roots, the young plants can move into the greenhouse.",
      ],
      [
        "Pépinière",
        "Boutures|Racines|Repiquage",
        "La menthe et le thym se multiplient par bouturage. Une fois les racines formées, les jeunes plants peuvent rejoindre la serre.",
      ],
    ],
    [
      [
        "Hydroponics",
        "Reservoir|Roots|Return flow",
        "A pump carries nutrient solution to the roots. Surplus solution drains back into the reservoir, where growers can check acidity and nutrient levels.",
      ],
      [
        "Hydroponie",
        "Réservoir|Racines|Retour",
        "Une pompe apporte la solution nutritive aux racines. Le surplus retourne au réservoir où les producteurs peuvent contrôler le pH et la concentration en nutriments.",
      ],
    ],
    [
      [
        "Aquaponics",
        "Fish|Biofilter|Plants",
        "Bacteria in the biofilter turn ammonia from fish waste into nitrate. Plants take up these nutrients before the water returns to the fish tank.",
      ],
      [
        "Aquaponie",
        "Poissons|Biofiltre|Plantes",
        "Les bactéries du biofiltre transforment l’ammoniac des rejets des poissons en nitrates. Les plantes absorbent ces nutriments avant le retour de l’eau au bassin.",
      ],
    ],
  ],
  culture: [
    [
      [
        "Artist residencies",
        "Farm materials|Open studio|Exhibition",
        "Visiting artists could use fibres and pigments from the farm. Open studio days would let visitors meet them and see work in progress.",
      ],
      [
        "Résidences d’artistes",
        "Matières locales|Atelier|Exposition",
        "Les artistes en résidence pourraient travailler les fibres et pigments de la ferme. Des ateliers ouverts permettraient au public de découvrir les œuvres en cours.",
      ],
    ],
    [
      [
        "Field workshops",
        "Observe|Measure|Compare",
        "In a practical workshop, growers could compare water use for the same crop in soil and in a recirculating greenhouse system.",
      ],
      [
        "Ateliers agricoles",
        "Observer|Mesurer|Comparer",
        "Les producteurs pourraient comparer les besoins en eau d’une même culture en pleine terre et en serre avec recirculation de l’eau.",
      ],
    ],
    [
      [
        "Family days",
        "Sowing|Harvest|Kitchen",
        "Families could follow a seed from the greenhouse to the kitchen, identify herbs by scent and taste them in a seasonal dish.",
      ],
      [
        "En famille",
        "Semis|Récolte|Cuisine",
        "Les familles pourraient suivre une graine de la serre à la cuisine, reconnaître les herbes à leur parfum et les goûter dans un plat de saison.",
      ],
    ],
  ],
  stay: [
    [
      [
        "Accommodation",
        "Yurts|Tiny houses",
        "The proposed retreat offers two ways to stay close to the gardens, a round canvas yurt or a compact timber cabin. Bookings are not yet open.",
      ],
      [
        "Hébergement",
        "Yourtes|Mini-maisons",
        "Le projet prévoit deux types de séjour près des jardins, en yourte de toile ou en petite maison en bois. Les réservations ne sont pas encore ouvertes.",
      ],
    ],
    [
      [
        "Coworking",
        "Shared desks|Garden views",
        "A quiet workspace overlooking the growing beds would give guests a place to work between farm visits and workshops.",
      ],
      [
        "Coworking",
        "Bureaux partagés|Vue sur les cultures",
        "Un espace calme face aux cultures permettrait de travailler entre deux visites de la ferme ou deux ateliers.",
      ],
    ],
    [
      [
        "Dining",
        "Harvest|Kitchen|Terrace",
        "Weekend menus would follow the harvest. Herbs from the greenhouse and vegetables from the beds could reach the terrace on the day they are picked.",
      ],
      [
        "À table",
        "Récolte|Cuisine|Terrasse",
        "Les récoltes guideraient les menus du week-end. Herbes de la serre et légumes du jardin pourraient être servis en terrasse le jour de la cueillette.",
      ],
    ],
    [
      [
        "Local products",
        "Herbs|Drying|Infusions",
        "Fresh mint and thyme could be sold in bunches or dried for herbal teas, extending the harvest beyond the growing season.",
      ],
      [
        "Produits locaux",
        "Herbes|Séchage|Tisanes",
        "La menthe et le thym pourraient être proposés en bouquets frais ou séchés pour des tisanes à déguster après la saison des récoltes.",
      ],
    ],
  ],
  cycle: [
    [
      [
        "Rainwater reuse",
        "Roofs|Filter|Storage",
        "Gutters would collect rain from greenhouse roofs. A screen keeps leaves out of storage tanks that supply water for irrigation.",
      ],
      [
        "Eau de pluie",
        "Toitures|Filtre|Stockage",
        "Les gouttières des serres recueilleraient la pluie. Un filtre retient les feuilles avant le stockage dans les cuves destinées à l’arrosage.",
      ],
    ],
    [
      [
        "Irrigation",
        "Tank|Drip lines|Roots",
        "Soil moisture readings help growers decide when to water. Drip lines deliver stored water near the roots to reduce evaporation.",
      ],
      [
        "Irrigation",
        "Cuve|Goutte-à-goutte|Racines",
        "La mesure de l’humidité du sol guide les arrosages. Le goutte-à-goutte distribue l’eau stockée près des racines pour réduire l’évaporation.",
      ],
    ],
    [
      [
        "Composting",
        "Plant residues|Compost|Orchard",
        "Crop trimmings mixed with dry leaves break down in aerated bins. Mature compost returns organic matter to the orchard soil.",
      ],
      [
        "Compostage",
        "Résidus végétaux|Compost|Verger",
        "Les résidus de culture mélangés à des feuilles sèches se décomposent dans des bacs aérés. Le compost mûr enrichit le sol du verger en matière organique.",
      ],
    ],
  ],
};
