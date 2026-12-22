# Modules and interfaces

## Solar panels (`solar`)
Status / Statut: planned
### Inputs
- —
### Outputs
- Electricity: Solar panels → Energy hub (planned)

## Wind turbine (`wind`)
Status / Statut: planned
### Inputs
- —
### Outputs
- Electricity: Wind turbine → Energy hub (planned)

## Hydrokinetic turbine (`hydro`)
Status / Statut: planned
### Inputs
- —
### Outputs
- Electricity: Hydrokinetic turbine → Energy hub (planned)

## Energy hub (`energy_hub`)
Status / Statut: planned
### Inputs
- Electricity: Solar panels → Energy hub (planned)
- Electricity: Wind turbine → Energy hub (planned)
- Electricity: Hydrokinetic turbine → Energy hub (planned)
- Electricity: Battery storage → Energy hub (conditional)
- Electricity: Biogas generator → Energy hub (conditional)
### Outputs
- Electricity: Energy hub → Hydroponics (planned)
- Electricity: Energy hub → Aquaponics (planned)
- Electricity: Energy hub → Orchard (planned)
- Electricity: Energy hub → Saffron greenhouse (planned)
- Electricity: Energy hub → Water treatment (planned)
- Electricity: Energy hub → Processing (planned)
- Electricity: Energy hub → Packaging (planned)
- Electricity: Energy hub → Restaurant (planned)
- Electricity: Energy hub → Farm shop (planned)
- Electricity: Energy hub → Tiny houses (planned)
- Electricity: Energy hub → Yurts (planned)
- Electricity: Energy hub → Green coworking (planned)
- Electricity: Energy hub → Seminar hall (planned)
- Electricity: Energy hub → Farmer training (planned)
- Electricity: Energy hub → Artist residency (planned)
- Electricity: Energy hub → Event space (planned)
- Electricity: Energy hub → Family activities (planned)
- Electricity: Energy hub → Battery storage (conditional)
- Electricity: Energy hub → Electricity grid (conditional)
- Electricity: Energy hub → EV charging (conditional)
- Knowledge: Energy hub → Farmer training (planned)

## Battery storage (`battery`)
Status / Statut: conditional
### Inputs
- Electricity: Energy hub → Battery storage (conditional)
### Outputs
- Electricity: Battery storage → Energy hub (conditional)

## Electricity grid (`grid`)
Status / Statut: conditional
### Inputs
- Electricity: Energy hub → Electricity grid (conditional)
### Outputs
- —

## EV charging (`ev`)
Status / Statut: conditional
### Inputs
- Electricity: Energy hub → EV charging (conditional)
### Outputs
- —

## Biogas generator (`generator`)
Status / Statut: conditional
### Inputs
- Biogas: Biogas distribution → Biogas generator (conditional)
### Outputs
- Electricity: Biogas generator → Energy hub (conditional)

## Rainwater collection (`rain`)
Status / Statut: planned
### Inputs
- —
### Outputs
- Water: Rainwater collection → Water treatment (conditional)

## Greywater collection (`grey`)
Status / Statut: planned
### Inputs
- Wastewater: Restaurant → Greywater collection (planned)
- Wastewater: Tiny houses → Greywater collection (planned)
- Wastewater: Yurts → Greywater collection (planned)
- Wastewater: Green coworking → Greywater collection (planned)
- Wastewater: Seminar hall → Greywater collection (planned)
- Wastewater: Artist residency → Greywater collection (planned)
- Wastewater: Event space → Greywater collection (planned)
- Wastewater: Farmer training → Greywater collection (planned)
- Wastewater: Family activities → Greywater collection (planned)
### Outputs
- Water: Greywater collection → Water treatment (conditional)

## Blackwater collection (`black`)
Status / Statut: planned
### Inputs
- Wastewater: Restaurant → Blackwater collection (planned)
- Wastewater: Tiny houses → Blackwater collection (planned)
- Wastewater: Yurts → Blackwater collection (planned)
- Wastewater: Green coworking → Blackwater collection (planned)
- Wastewater: Seminar hall → Blackwater collection (planned)
- Wastewater: Artist residency → Blackwater collection (planned)
- Wastewater: Event space → Blackwater collection (planned)
- Wastewater: Farmer training → Blackwater collection (planned)
- Wastewater: Family activities → Blackwater collection (planned)
### Outputs
- Wastewater: Blackwater collection → Blackwater treatment (conditional)
- Wastewater: Blackwater collection → HomeBiogas (conditional)

## Water treatment (`treatment`)
Status / Statut: planned
### Inputs
- Electricity: Energy hub → Water treatment (planned)
- Water: Rainwater collection → Water treatment (conditional)
- Water: Greywater collection → Water treatment (conditional)
### Outputs
- Water: Water treatment → Water storage (conditional)
- Knowledge: Water treatment → Farmer training (planned)

## Blackwater treatment (`sanitation`)
Status / Statut: conditional
### Inputs
- Wastewater: Blackwater collection → Blackwater treatment (conditional)
### Outputs
- Wastewater: Blackwater treatment → Approved discharge (conditional)

## Water storage (`storage`)
Status / Statut: planned
### Inputs
- Water: Water treatment → Water storage (conditional)
- Water: External water supply → Water storage (planned)
### Outputs
- Water: Water storage → Hydroponics (conditional)
- Water: Water storage → Aquaponics (conditional)
- Water: Water storage → Orchard (conditional)
- Water: Water storage → Saffron greenhouse (conditional)
- Water: Water storage → Nutrient preparation (conditional)

## External water supply (`freshwater`)
Status / Statut: planned
### Inputs
- —
### Outputs
- Water: External water supply → Water storage (planned)

## Approved discharge (`discharge`)
Status / Statut: conditional
### Inputs
- Wastewater: Blackwater treatment → Approved discharge (conditional)
### Outputs
- —

## Organic waste collection (`waste`)
Status / Statut: planned
### Inputs
- Organic waste: Hydroponics → Organic waste collection (planned)
- Organic waste: Aquaponics → Organic waste collection (planned)
- Organic waste: Orchard → Organic waste collection (planned)
- Organic waste: Saffron greenhouse → Organic waste collection (planned)
- Organic waste: Processing → Organic waste collection (planned)
- Organic waste: Restaurant → Organic waste collection (planned)
- Organic waste: Farm shop → Organic waste collection (planned)
- Organic waste: Partner organic waste → Organic waste collection (planned)
### Outputs
- Organic waste: Organic waste collection → HomeBiogas (conditional)
- Organic waste: Organic waste collection → Composting (conditional)

## HomeBiogas (`homebiogas`)
Status / Statut: planned
### Inputs
- Wastewater: Blackwater collection → HomeBiogas (conditional)
- Organic waste: Organic waste collection → HomeBiogas (conditional)
### Outputs
- Biogas: HomeBiogas → Biogas distribution (planned)
- Nutrients: HomeBiogas → Digestate treatment (conditional)
- Knowledge: HomeBiogas → Farmer training (planned)

## Biogas distribution (`gas`)
Status / Statut: planned
### Inputs
- Biogas: HomeBiogas → Biogas distribution (planned)
### Outputs
- Biogas: Biogas distribution → Restaurant (planned)
- Biogas: Biogas distribution → Biogas generator (conditional)

## Digestate treatment (`digestate`)
Status / Statut: conditional
### Inputs
- Nutrients: HomeBiogas → Digestate treatment (conditional)
### Outputs
- Nutrients: Digestate treatment → Nutrient preparation (conditional)

## Nutrient preparation (`nutrients`)
Status / Statut: planned
### Inputs
- Water: Water storage → Nutrient preparation (conditional)
- Nutrients: Digestate treatment → Nutrient preparation (conditional)
- Nutrients: External nutrients → Nutrient preparation (planned)
### Outputs
- Nutrients: Nutrient preparation → Hydroponics (conditional)
- Nutrients: Nutrient preparation → Orchard (conditional)
- Nutrients: Nutrient preparation → Saffron greenhouse (conditional)

## Composting (`compost`)
Status / Statut: planned
### Inputs
- Organic waste: Organic waste collection → Composting (conditional)
### Outputs
- Nutrients: Composting → Orchard (conditional)
- Nutrients: Composting → Saffron greenhouse (conditional)

## Partner organic waste (`external_waste`)
Status / Statut: planned
### Inputs
- —
### Outputs
- Organic waste: Partner organic waste → Organic waste collection (planned)

## External nutrients (`external_nutrients`)
Status / Statut: planned
### Inputs
- —
### Outputs
- Nutrients: External nutrients → Nutrient preparation (planned)

## Hydroponics (`hydroponics`)
Status / Statut: planned
### Inputs
- Electricity: Energy hub → Hydroponics (planned)
- Water: Water storage → Hydroponics (conditional)
- Nutrients: Nutrient preparation → Hydroponics (conditional)
### Outputs
- Organic waste: Hydroponics → Organic waste collection (planned)
- Products: Hydroponics → Processing (planned)
- Products: Hydroponics → Restaurant (planned)
- Products: Hydroponics → Farm shop (planned)
- Knowledge: Hydroponics → Farmer training (planned)

## Aquaponics (`aquaponics`)
Status / Statut: conceptual
### Inputs
- Electricity: Energy hub → Aquaponics (planned)
- Water: Water storage → Aquaponics (conditional)
- Nutrients: Fish feed → Aquaponics (planned)
### Outputs
- Organic waste: Aquaponics → Organic waste collection (planned)
- Products: Aquaponics → Processing (planned)
- Products: Aquaponics → Restaurant (planned)
- Products: Aquaponics → Farm shop (planned)
- Knowledge: Aquaponics → Farmer training (planned)

## Fish feed (`fish_feed`)
Status / Statut: planned
### Inputs
- —
### Outputs
- Nutrients: Fish feed → Aquaponics (planned)

## Orchard (`orchard`)
Status / Statut: planned
### Inputs
- Electricity: Energy hub → Orchard (planned)
- Water: Water storage → Orchard (conditional)
- Nutrients: Nutrient preparation → Orchard (conditional)
- Nutrients: Composting → Orchard (conditional)
### Outputs
- Organic waste: Orchard → Organic waste collection (planned)
- Products: Orchard → Processing (planned)
- Products: Orchard → Restaurant (planned)
- Products: Orchard → Farm shop (planned)

## Saffron greenhouse (`saffron`)
Status / Statut: conceptual
### Inputs
- Electricity: Energy hub → Saffron greenhouse (planned)
- Water: Water storage → Saffron greenhouse (conditional)
- Nutrients: Nutrient preparation → Saffron greenhouse (conditional)
- Nutrients: Composting → Saffron greenhouse (conditional)
### Outputs
- Organic waste: Saffron greenhouse → Organic waste collection (planned)
- Products: Saffron greenhouse → Processing (planned)
- Products: Saffron greenhouse → Restaurant (planned)
- Products: Saffron greenhouse → Farm shop (planned)

## Microalgae (`microalgae`)
Status / Statut: conceptual
### Inputs
- —
### Outputs
- —

## Processing (`processing`)
Status / Statut: planned
### Inputs
- Electricity: Energy hub → Processing (planned)
- Products: Hydroponics → Processing (planned)
- Products: Aquaponics → Processing (planned)
- Products: Orchard → Processing (planned)
- Products: Saffron greenhouse → Processing (planned)
### Outputs
- Organic waste: Processing → Organic waste collection (planned)
- Products: Processing → Packaging (planned)
- Products: Processing → Restaurant (planned)

## Packaging (`packaging`)
Status / Statut: planned
### Inputs
- Electricity: Energy hub → Packaging (planned)
- Products: Processing → Packaging (planned)
### Outputs
- Products: Packaging → Farm shop (planned)
- Products: Packaging → Farmers market (planned)
- Products: Packaging → Online shop (planned)
- Products: Packaging → Local distribution (planned)

## Restaurant (`restaurant`)
Status / Statut: planned
### Inputs
- Electricity: Energy hub → Restaurant (planned)
- Biogas: Biogas distribution → Restaurant (planned)
- Products: Hydroponics → Restaurant (planned)
- Products: Aquaponics → Restaurant (planned)
- Products: Orchard → Restaurant (planned)
- Products: Saffron greenhouse → Restaurant (planned)
- Products: Processing → Restaurant (planned)
- Visitors: Visitors → Restaurant (planned)
### Outputs
- Wastewater: Restaurant → Greywater collection (planned)
- Wastewater: Restaurant → Blackwater collection (planned)
- Organic waste: Restaurant → Organic waste collection (planned)
- Services: Restaurant → World culture festival (planned)

## Farm shop (`shop`)
Status / Statut: planned
### Inputs
- Electricity: Energy hub → Farm shop (planned)
- Products: Hydroponics → Farm shop (planned)
- Products: Aquaponics → Farm shop (planned)
- Products: Orchard → Farm shop (planned)
- Products: Saffron greenhouse → Farm shop (planned)
- Products: Packaging → Farm shop (planned)
- Visitors: Visitors → Farm shop (planned)
### Outputs
- Organic waste: Farm shop → Organic waste collection (planned)
- Services: Farm shop → World culture festival (planned)

## Farmers market (`market`)
Status / Statut: planned
### Inputs
- Products: Packaging → Farmers market (planned)
### Outputs
- —

## Online shop (`online`)
Status / Statut: planned
### Inputs
- Products: Packaging → Online shop (planned)
### Outputs
- —

## Local distribution (`distribution`)
Status / Statut: planned
### Inputs
- Products: Packaging → Local distribution (planned)
### Outputs
- —

## Tiny houses (`tiny`)
Status / Statut: planned
### Inputs
- Electricity: Energy hub → Tiny houses (planned)
- Visitors: Visitors → Tiny houses (planned)
### Outputs
- Wastewater: Tiny houses → Greywater collection (planned)
- Wastewater: Tiny houses → Blackwater collection (planned)
- Services: Tiny houses → World culture festival (planned)

## Yurts (`yurts`)
Status / Statut: planned
### Inputs
- Electricity: Energy hub → Yurts (planned)
- Visitors: Visitors → Yurts (planned)
### Outputs
- Wastewater: Yurts → Greywater collection (planned)
- Wastewater: Yurts → Blackwater collection (planned)
- Services: Yurts → World culture festival (planned)

## Green coworking (`cowork`)
Status / Statut: planned
### Inputs
- Electricity: Energy hub → Green coworking (planned)
- Visitors: Visitors → Green coworking (planned)
### Outputs
- Wastewater: Green coworking → Greywater collection (planned)
- Wastewater: Green coworking → Blackwater collection (planned)

## Seminar hall (`seminar`)
Status / Statut: planned
### Inputs
- Electricity: Energy hub → Seminar hall (planned)
- Knowledge: Farmer training → Seminar hall (planned)
### Outputs
- Wastewater: Seminar hall → Greywater collection (planned)
- Wastewater: Seminar hall → Blackwater collection (planned)

## Farmer training (`training`)
Status / Statut: planned
### Inputs
- Electricity: Energy hub → Farmer training (planned)
- Knowledge: Hydroponics → Farmer training (planned)
- Knowledge: Aquaponics → Farmer training (planned)
- Knowledge: Energy hub → Farmer training (planned)
- Knowledge: HomeBiogas → Farmer training (planned)
- Knowledge: Water treatment → Farmer training (planned)
- Visitors: Visitors → Farmer training (planned)
### Outputs
- Wastewater: Farmer training → Greywater collection (planned)
- Wastewater: Farmer training → Blackwater collection (planned)
- Knowledge: Farmer training → Seminar hall (planned)
- Knowledge: Farmer training → External farmers (planned)
- Knowledge: Farmer training → Family activities (planned)

## Artist residency (`artists`)
Status / Statut: planned
### Inputs
- Electricity: Energy hub → Artist residency (planned)
- Visitors: Visitors → Artist residency (planned)
### Outputs
- Wastewater: Artist residency → Greywater collection (planned)
- Wastewater: Artist residency → Blackwater collection (planned)
- Services: Artist residency → World culture festival (planned)

## Event space (`events`)
Status / Statut: planned
### Inputs
- Electricity: Energy hub → Event space (planned)
### Outputs
- Wastewater: Event space → Greywater collection (planned)
- Wastewater: Event space → Blackwater collection (planned)
- Services: Event space → World culture festival (planned)

## Family activities (`family`)
Status / Statut: planned
### Inputs
- Electricity: Energy hub → Family activities (planned)
- Knowledge: Farmer training → Family activities (planned)
- Visitors: Visitors → Family activities (planned)
### Outputs
- Wastewater: Family activities → Greywater collection (planned)
- Wastewater: Family activities → Blackwater collection (planned)

## World culture festival (`festival`)
Status / Statut: planned
### Inputs
- Visitors: Visitors → World culture festival (planned)
- Services: Tiny houses → World culture festival (planned)
- Services: Yurts → World culture festival (planned)
- Services: Restaurant → World culture festival (planned)
- Services: Artist residency → World culture festival (planned)
- Services: Event space → World culture festival (planned)
- Services: Farm shop → World culture festival (planned)
### Outputs
- —

## Visitors (`visitors`)
Status / Statut: planned
### Inputs
- —
### Outputs
- Visitors: Visitors → Tiny houses (planned)
- Visitors: Visitors → Yurts (planned)
- Visitors: Visitors → Green coworking (planned)
- Visitors: Visitors → Farmer training (planned)
- Visitors: Visitors → Artist residency (planned)
- Visitors: Visitors → World culture festival (planned)
- Visitors: Visitors → Restaurant (planned)
- Visitors: Visitors → Farm shop (planned)
- Visitors: Visitors → Family activities (planned)

## External farmers (`farmers`)
Status / Statut: planned
### Inputs
- Knowledge: Farmer training → External farmers (planned)
### Outputs
- —

Aquaponics: internal fish tank → biofilter → plants → fish tank loop. Microalgae remains a future concept without validated connections.