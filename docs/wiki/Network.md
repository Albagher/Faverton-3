# Network · Réseau

[Wiki](README.md) · [Views / Vues](Modules.md) · [JSON](../../RESOURCE_FLOWS.json) · [Inputs and outputs](../en/MODULES.md) · [Entrées et sorties](../fr/MODULES.md)

Each row lists the destinations of one resource from the named node. Follow a destination to continue the route. **?** marks a conditional link. A dash means no outgoing link is recorded.

Chaque ligne indique les destinataires d’une ressource issue du nœud indiqué. Suivez un destinataire pour poursuivre le parcours. **?** indique une liaison sous conditions. Un tiret indique qu’aucune sortie n’est renseignée.

| Resource / Ressource | Planned / Prévues | Conditional / Sous conditions |
|---|---:|---:|
| Electricity / Électricité | 20 | 5 |
| Water / Eau | 1 | 8 |
| Wastewater / Eaux usées | 18 | 3 |
| Organic waste / Déchets organiques | 8 | 2 |
| Biogas / Biogaz | 2 | 1 |
| Nutrients / Nutriments | 2 | 7 |
| Products / Produits | 18 | 0 |
| Knowledge / Connaissances | 8 | 0 |
| Visitors / Visiteurs | 9 | 0 |
| Services | 6 | 0 |
| **Total** | **92** | **26** |

## Nodes · Nœuds

[Solar panels / Panneaux solaires](#solar) · [Wind turbine / Éolienne](#wind) · [Hydrokinetic turbine / Turbine hydrocinétique](#hydro) · [Energy hub / Gestion énergétique](#energy_hub) · [Battery storage / Batteries](#battery) · [Electricity grid / Réseau électrique](#grid) · [EV charging / Recharge électrique](#ev) · [Biogas generator / Générateur à biogaz](#generator) · [Rainwater collection / Collecte pluviale](#rain) · [Greywater collection / Collecte eaux grises](#grey) · [Blackwater collection / Collecte eaux noires](#black) · [Water treatment / Traitement des eaux](#treatment) · [Blackwater treatment / Assainissement](#sanitation) · [Water storage / Stockage eau](#storage) · [External water supply / Eau externe](#freshwater) · [Approved discharge / Rejet autorisé](#discharge) · [Organic waste collection / Collecte déchets organiques](#waste) · [HomeBiogas](#homebiogas) · [Biogas distribution / Distribution biogaz](#gas) · [Digestate treatment / Traitement digestat](#digestate) · [Nutrient preparation / Préparation nutriments](#nutrients) · [Composting / Compostage](#compost) · [Partner organic waste / Déchets partenaires](#external_waste) · [External nutrients / Nutriments externes](#external_nutrients) · [Hydroponics / Hydroponie](#hydroponics) · [Aquaponics / Aquaponie](#aquaponics) · [Fish feed / Aliments poissons](#fish_feed) · [Orchard / Verger](#orchard) · [Saffron greenhouse / Serre safran](#saffron) · [Microalgae / Microalgues](#microalgae) · [Processing / Transformation](#processing) · [Packaging / Conditionnement](#packaging) · [Restaurant](#restaurant) · [Farm shop / Boutique](#shop) · [Farmers market / Marché](#market) · [Online shop / Boutique en ligne](#online) · [Local distribution / Distribution locale](#distribution) · [Tiny houses](#tiny) · [Yurts / Yourtes](#yurts) · [Green coworking / Coworking vert](#cowork) · [Seminar hall / Salle de séminaire](#seminar) · [Farmer training / Formation agricole](#training) · [Artist residency / Résidence artistique](#artists) · [Event space / Espace événementiel](#events) · [Family activities / Activités familiales](#family) · [World culture festival / Festival des cultures du monde](#festival) · [Visitors / Visiteurs](#visitors) · [External farmers / Agriculteurs externes](#farmers)

## solar

**Solar panels / Panneaux solaires** · Planned / Prévu

- Electricity / Électricité → [Energy hub / Gestion énergétique](#energy_hub)

## wind

**Wind turbine / Éolienne** · Planned / Prévu

- Electricity / Électricité → [Energy hub / Gestion énergétique](#energy_hub)

## hydro

**Hydrokinetic turbine / Turbine hydrocinétique** · Planned / Prévu

- Electricity / Électricité → [Energy hub / Gestion énergétique](#energy_hub)

## energy_hub

**Energy hub / Gestion énergétique** · Planned / Prévu

- Electricity / Électricité → [Hydroponics / Hydroponie](#hydroponics), [Aquaponics / Aquaponie](#aquaponics), [Orchard / Verger](#orchard), [Saffron greenhouse / Serre safran](#saffron), [Water treatment / Traitement des eaux](#treatment), [Processing / Transformation](#processing), [Packaging / Conditionnement](#packaging), [Restaurant](#restaurant), [Farm shop / Boutique](#shop), [Tiny houses](#tiny), [Yurts / Yourtes](#yurts), [Green coworking / Coworking vert](#cowork), [Seminar hall / Salle de séminaire](#seminar), [Farmer training / Formation agricole](#training), [Artist residency / Résidence artistique](#artists), [Event space / Espace événementiel](#events), [Family activities / Activités familiales](#family), [Battery storage / Batteries](#battery) **?**, [Electricity grid / Réseau électrique](#grid) **?**, [EV charging / Recharge électrique](#ev) **?**
- Knowledge / Connaissances → [Farmer training / Formation agricole](#training)

## battery

**Battery storage / Batteries** · Conditional / Sous conditions

- Electricity / Électricité → [Energy hub / Gestion énergétique](#energy_hub) **?**

## grid

**Electricity grid / Réseau électrique** · Conditional / Sous conditions

—

## ev

**EV charging / Recharge électrique** · Conditional / Sous conditions

—

## generator

**Biogas generator / Générateur à biogaz** · Conditional / Sous conditions

- Electricity / Électricité → [Energy hub / Gestion énergétique](#energy_hub) **?**

## rain

**Rainwater collection / Collecte pluviale** · Planned / Prévu

- Water / Eau → [Water treatment / Traitement des eaux](#treatment) **?**

## grey

**Greywater collection / Collecte eaux grises** · Planned / Prévu

- Water / Eau → [Water treatment / Traitement des eaux](#treatment) **?**

## black

**Blackwater collection / Collecte eaux noires** · Planned / Prévu

- Wastewater / Eaux usées → [Blackwater treatment / Assainissement](#sanitation) **?**, [HomeBiogas](#homebiogas) **?**

## treatment

**Water treatment / Traitement des eaux** · Planned / Prévu

- Water / Eau → [Water storage / Stockage eau](#storage) **?**
- Knowledge / Connaissances → [Farmer training / Formation agricole](#training)

## sanitation

**Blackwater treatment / Assainissement** · Conditional / Sous conditions

- Wastewater / Eaux usées → [Approved discharge / Rejet autorisé](#discharge) **?**

## storage

**Water storage / Stockage eau** · Planned / Prévu

- Water / Eau → [Hydroponics / Hydroponie](#hydroponics) **?**, [Aquaponics / Aquaponie](#aquaponics) **?**, [Orchard / Verger](#orchard) **?**, [Saffron greenhouse / Serre safran](#saffron) **?**, [Nutrient preparation / Préparation nutriments](#nutrients) **?**

## freshwater

**External water supply / Eau externe** · Planned / Prévu

- Water / Eau → [Water storage / Stockage eau](#storage)

## discharge

**Approved discharge / Rejet autorisé** · Conditional / Sous conditions

—

## waste

**Organic waste collection / Collecte déchets organiques** · Planned / Prévu

- Organic waste / Déchets organiques → [HomeBiogas](#homebiogas) **?**, [Composting / Compostage](#compost) **?**

## homebiogas

**HomeBiogas** · Planned / Prévu

- Biogas / Biogaz → [Biogas distribution / Distribution biogaz](#gas)
- Nutrients / Nutriments → [Digestate treatment / Traitement digestat](#digestate) **?**
- Knowledge / Connaissances → [Farmer training / Formation agricole](#training)

## gas

**Biogas distribution / Distribution biogaz** · Planned / Prévu

- Biogas / Biogaz → [Restaurant](#restaurant), [Biogas generator / Générateur à biogaz](#generator) **?**

## digestate

**Digestate treatment / Traitement digestat** · Conditional / Sous conditions

- Nutrients / Nutriments → [Nutrient preparation / Préparation nutriments](#nutrients) **?**

## nutrients

**Nutrient preparation / Préparation nutriments** · Planned / Prévu

- Nutrients / Nutriments → [Hydroponics / Hydroponie](#hydroponics) **?**, [Orchard / Verger](#orchard) **?**, [Saffron greenhouse / Serre safran](#saffron) **?**

## compost

**Composting / Compostage** · Planned / Prévu

- Nutrients / Nutriments → [Orchard / Verger](#orchard) **?**, [Saffron greenhouse / Serre safran](#saffron) **?**

## external_waste

**Partner organic waste / Déchets partenaires** · Planned / Prévu

- Organic waste / Déchets organiques → [Organic waste collection / Collecte déchets organiques](#waste)

## external_nutrients

**External nutrients / Nutriments externes** · Planned / Prévu

- Nutrients / Nutriments → [Nutrient preparation / Préparation nutriments](#nutrients)

## hydroponics

**Hydroponics / Hydroponie** · Planned / Prévu

- Organic waste / Déchets organiques → [Organic waste collection / Collecte déchets organiques](#waste)
- Products / Produits → [Processing / Transformation](#processing), [Restaurant](#restaurant), [Farm shop / Boutique](#shop)
- Knowledge / Connaissances → [Farmer training / Formation agricole](#training)

## aquaponics

**Aquaponics / Aquaponie** · Concept / À l’étude

- Organic waste / Déchets organiques → [Organic waste collection / Collecte déchets organiques](#waste)
- Products / Produits → [Processing / Transformation](#processing), [Restaurant](#restaurant), [Farm shop / Boutique](#shop)
- Knowledge / Connaissances → [Farmer training / Formation agricole](#training)

## fish_feed

**Fish feed / Aliments poissons** · Planned / Prévu

- Nutrients / Nutriments → [Aquaponics / Aquaponie](#aquaponics)

## orchard

**Orchard / Verger** · Planned / Prévu

- Organic waste / Déchets organiques → [Organic waste collection / Collecte déchets organiques](#waste)
- Products / Produits → [Processing / Transformation](#processing), [Restaurant](#restaurant), [Farm shop / Boutique](#shop)

## saffron

**Saffron greenhouse / Serre safran** · Concept / À l’étude

- Organic waste / Déchets organiques → [Organic waste collection / Collecte déchets organiques](#waste)
- Products / Produits → [Processing / Transformation](#processing), [Restaurant](#restaurant), [Farm shop / Boutique](#shop)

## microalgae

**Microalgae / Microalgues** · Concept / À l’étude

—

## processing

**Processing / Transformation** · Planned / Prévu

- Organic waste / Déchets organiques → [Organic waste collection / Collecte déchets organiques](#waste)
- Products / Produits → [Packaging / Conditionnement](#packaging), [Restaurant](#restaurant)

## packaging

**Packaging / Conditionnement** · Planned / Prévu

- Products / Produits → [Farm shop / Boutique](#shop), [Farmers market / Marché](#market), [Online shop / Boutique en ligne](#online), [Local distribution / Distribution locale](#distribution)

## restaurant

**Restaurant** · Planned / Prévu

- Wastewater / Eaux usées → [Greywater collection / Collecte eaux grises](#grey), [Blackwater collection / Collecte eaux noires](#black)
- Organic waste / Déchets organiques → [Organic waste collection / Collecte déchets organiques](#waste)
- Services → [World culture festival / Festival des cultures du monde](#festival)

## shop

**Farm shop / Boutique** · Planned / Prévu

- Organic waste / Déchets organiques → [Organic waste collection / Collecte déchets organiques](#waste)
- Services → [World culture festival / Festival des cultures du monde](#festival)

## market

**Farmers market / Marché** · Planned / Prévu

—

## online

**Online shop / Boutique en ligne** · Planned / Prévu

—

## distribution

**Local distribution / Distribution locale** · Planned / Prévu

—

## tiny

**Tiny houses** · Planned / Prévu

- Wastewater / Eaux usées → [Greywater collection / Collecte eaux grises](#grey), [Blackwater collection / Collecte eaux noires](#black)
- Services → [World culture festival / Festival des cultures du monde](#festival)

## yurts

**Yurts / Yourtes** · Planned / Prévu

- Wastewater / Eaux usées → [Greywater collection / Collecte eaux grises](#grey), [Blackwater collection / Collecte eaux noires](#black)
- Services → [World culture festival / Festival des cultures du monde](#festival)

## cowork

**Green coworking / Coworking vert** · Planned / Prévu

- Wastewater / Eaux usées → [Greywater collection / Collecte eaux grises](#grey), [Blackwater collection / Collecte eaux noires](#black)

## seminar

**Seminar hall / Salle de séminaire** · Planned / Prévu

- Wastewater / Eaux usées → [Greywater collection / Collecte eaux grises](#grey), [Blackwater collection / Collecte eaux noires](#black)

## training

**Farmer training / Formation agricole** · Planned / Prévu

- Wastewater / Eaux usées → [Greywater collection / Collecte eaux grises](#grey), [Blackwater collection / Collecte eaux noires](#black)
- Knowledge / Connaissances → [Seminar hall / Salle de séminaire](#seminar), [External farmers / Agriculteurs externes](#farmers), [Family activities / Activités familiales](#family)

## artists

**Artist residency / Résidence artistique** · Planned / Prévu

- Wastewater / Eaux usées → [Greywater collection / Collecte eaux grises](#grey), [Blackwater collection / Collecte eaux noires](#black)
- Services → [World culture festival / Festival des cultures du monde](#festival)

## events

**Event space / Espace événementiel** · Planned / Prévu

- Wastewater / Eaux usées → [Greywater collection / Collecte eaux grises](#grey), [Blackwater collection / Collecte eaux noires](#black)
- Services → [World culture festival / Festival des cultures du monde](#festival)

## family

**Family activities / Activités familiales** · Planned / Prévu

- Wastewater / Eaux usées → [Greywater collection / Collecte eaux grises](#grey), [Blackwater collection / Collecte eaux noires](#black)

## festival

**World culture festival / Festival des cultures du monde** · Planned / Prévu

—

## visitors

**Visitors / Visiteurs** · Planned / Prévu

- Visitors / Visiteurs → [Tiny houses](#tiny), [Yurts / Yourtes](#yurts), [Green coworking / Coworking vert](#cowork), [Farmer training / Formation agricole](#training), [Artist residency / Résidence artistique](#artists), [World culture festival / Festival des cultures du monde](#festival), [Restaurant](#restaurant), [Farm shop / Boutique](#shop), [Family activities / Activités familiales](#family)

## farmers

**External farmers / Agriculteurs externes** · Planned / Prévu

—
