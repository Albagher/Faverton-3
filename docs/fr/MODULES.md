# Modules et interfaces

## Panneaux solaires (`solar`)
Status / Statut: planned
### Entrées
- —
### Sorties
- Électricité : Panneaux solaires → Gestion énergétique (planned)

## Éolienne (`wind`)
Status / Statut: planned
### Entrées
- —
### Sorties
- Électricité : Éolienne → Gestion énergétique (planned)

## Turbine hydrocinétique (`hydro`)
Status / Statut: planned
### Entrées
- —
### Sorties
- Électricité : Turbine hydrocinétique → Gestion énergétique (planned)

## Gestion énergétique (`energy_hub`)
Status / Statut: planned
### Entrées
- Électricité : Panneaux solaires → Gestion énergétique (planned)
- Électricité : Éolienne → Gestion énergétique (planned)
- Électricité : Turbine hydrocinétique → Gestion énergétique (planned)
- Électricité : Batteries → Gestion énergétique (conditional)
- Électricité : Générateur à biogaz → Gestion énergétique (conditional)
### Sorties
- Électricité : Gestion énergétique → Hydroponie (planned)
- Électricité : Gestion énergétique → Aquaponie (planned)
- Électricité : Gestion énergétique → Verger (planned)
- Électricité : Gestion énergétique → Serre safran (planned)
- Électricité : Gestion énergétique → Traitement des eaux (planned)
- Électricité : Gestion énergétique → Transformation (planned)
- Électricité : Gestion énergétique → Conditionnement (planned)
- Électricité : Gestion énergétique → Restaurant (planned)
- Électricité : Gestion énergétique → Boutique (planned)
- Électricité : Gestion énergétique → Tiny houses (planned)
- Électricité : Gestion énergétique → Yourtes (planned)
- Électricité : Gestion énergétique → Coworking vert (planned)
- Électricité : Gestion énergétique → Salle de séminaire (planned)
- Électricité : Gestion énergétique → Formation agricole (planned)
- Électricité : Gestion énergétique → Résidence artistique (planned)
- Électricité : Gestion énergétique → Espace événementiel (planned)
- Électricité : Gestion énergétique → Activités familiales (planned)
- Électricité : Gestion énergétique → Batteries (conditional)
- Électricité : Gestion énergétique → Réseau électrique (conditional)
- Électricité : Gestion énergétique → Recharge électrique (conditional)
- Connaissances : Gestion énergétique → Formation agricole (planned)

## Batteries (`battery`)
Status / Statut: conditional
### Entrées
- Électricité : Gestion énergétique → Batteries (conditional)
### Sorties
- Électricité : Batteries → Gestion énergétique (conditional)

## Réseau électrique (`grid`)
Status / Statut: conditional
### Entrées
- Électricité : Gestion énergétique → Réseau électrique (conditional)
### Sorties
- —

## Recharge électrique (`ev`)
Status / Statut: conditional
### Entrées
- Électricité : Gestion énergétique → Recharge électrique (conditional)
### Sorties
- —

## Générateur à biogaz (`generator`)
Status / Statut: conditional
### Entrées
- Biogaz : Distribution biogaz → Générateur à biogaz (conditional)
### Sorties
- Électricité : Générateur à biogaz → Gestion énergétique (conditional)

## Collecte pluviale (`rain`)
Status / Statut: planned
### Entrées
- —
### Sorties
- Eau : Collecte pluviale → Traitement des eaux (conditional)

## Collecte eaux grises (`grey`)
Status / Statut: planned
### Entrées
- Eaux usées : Restaurant → Collecte eaux grises (planned)
- Eaux usées : Tiny houses → Collecte eaux grises (planned)
- Eaux usées : Yourtes → Collecte eaux grises (planned)
- Eaux usées : Coworking vert → Collecte eaux grises (planned)
- Eaux usées : Salle de séminaire → Collecte eaux grises (planned)
- Eaux usées : Résidence artistique → Collecte eaux grises (planned)
- Eaux usées : Espace événementiel → Collecte eaux grises (planned)
- Eaux usées : Formation agricole → Collecte eaux grises (planned)
- Eaux usées : Activités familiales → Collecte eaux grises (planned)
### Sorties
- Eau : Collecte eaux grises → Traitement des eaux (conditional)

## Collecte eaux noires (`black`)
Status / Statut: planned
### Entrées
- Eaux usées : Restaurant → Collecte eaux noires (planned)
- Eaux usées : Tiny houses → Collecte eaux noires (planned)
- Eaux usées : Yourtes → Collecte eaux noires (planned)
- Eaux usées : Coworking vert → Collecte eaux noires (planned)
- Eaux usées : Salle de séminaire → Collecte eaux noires (planned)
- Eaux usées : Résidence artistique → Collecte eaux noires (planned)
- Eaux usées : Espace événementiel → Collecte eaux noires (planned)
- Eaux usées : Formation agricole → Collecte eaux noires (planned)
- Eaux usées : Activités familiales → Collecte eaux noires (planned)
### Sorties
- Eaux usées : Collecte eaux noires → Assainissement (conditional)
- Eaux usées : Collecte eaux noires → HomeBiogas (conditional)

## Traitement des eaux (`treatment`)
Status / Statut: planned
### Entrées
- Électricité : Gestion énergétique → Traitement des eaux (planned)
- Eau : Collecte pluviale → Traitement des eaux (conditional)
- Eau : Collecte eaux grises → Traitement des eaux (conditional)
### Sorties
- Eau : Traitement des eaux → Stockage eau (conditional)
- Connaissances : Traitement des eaux → Formation agricole (planned)

## Assainissement (`sanitation`)
Status / Statut: conditional
### Entrées
- Eaux usées : Collecte eaux noires → Assainissement (conditional)
### Sorties
- Eaux usées : Assainissement → Rejet autorisé (conditional)

## Stockage eau (`storage`)
Status / Statut: planned
### Entrées
- Eau : Traitement des eaux → Stockage eau (conditional)
- Eau : Eau externe → Stockage eau (planned)
### Sorties
- Eau : Stockage eau → Hydroponie (conditional)
- Eau : Stockage eau → Aquaponie (conditional)
- Eau : Stockage eau → Verger (conditional)
- Eau : Stockage eau → Serre safran (conditional)
- Eau : Stockage eau → Préparation nutriments (conditional)

## Eau externe (`freshwater`)
Status / Statut: planned
### Entrées
- —
### Sorties
- Eau : Eau externe → Stockage eau (planned)

## Rejet autorisé (`discharge`)
Status / Statut: conditional
### Entrées
- Eaux usées : Assainissement → Rejet autorisé (conditional)
### Sorties
- —

## Collecte déchets organiques (`waste`)
Status / Statut: planned
### Entrées
- Déchets organiques : Hydroponie → Collecte déchets organiques (planned)
- Déchets organiques : Aquaponie → Collecte déchets organiques (planned)
- Déchets organiques : Verger → Collecte déchets organiques (planned)
- Déchets organiques : Serre safran → Collecte déchets organiques (planned)
- Déchets organiques : Transformation → Collecte déchets organiques (planned)
- Déchets organiques : Restaurant → Collecte déchets organiques (planned)
- Déchets organiques : Boutique → Collecte déchets organiques (planned)
- Déchets organiques : Déchets partenaires → Collecte déchets organiques (planned)
### Sorties
- Déchets organiques : Collecte déchets organiques → HomeBiogas (conditional)
- Déchets organiques : Collecte déchets organiques → Compostage (conditional)

## HomeBiogas (`homebiogas`)
Status / Statut: planned
### Entrées
- Eaux usées : Collecte eaux noires → HomeBiogas (conditional)
- Déchets organiques : Collecte déchets organiques → HomeBiogas (conditional)
### Sorties
- Biogaz : HomeBiogas → Distribution biogaz (planned)
- Nutriments : HomeBiogas → Traitement digestat (conditional)
- Connaissances : HomeBiogas → Formation agricole (planned)

## Distribution biogaz (`gas`)
Status / Statut: planned
### Entrées
- Biogaz : HomeBiogas → Distribution biogaz (planned)
### Sorties
- Biogaz : Distribution biogaz → Restaurant (planned)
- Biogaz : Distribution biogaz → Générateur à biogaz (conditional)

## Traitement digestat (`digestate`)
Status / Statut: conditional
### Entrées
- Nutriments : HomeBiogas → Traitement digestat (conditional)
### Sorties
- Nutriments : Traitement digestat → Préparation nutriments (conditional)

## Préparation nutriments (`nutrients`)
Status / Statut: planned
### Entrées
- Eau : Stockage eau → Préparation nutriments (conditional)
- Nutriments : Traitement digestat → Préparation nutriments (conditional)
- Nutriments : Nutriments externes → Préparation nutriments (planned)
### Sorties
- Nutriments : Préparation nutriments → Hydroponie (conditional)
- Nutriments : Préparation nutriments → Verger (conditional)
- Nutriments : Préparation nutriments → Serre safran (conditional)

## Compostage (`compost`)
Status / Statut: planned
### Entrées
- Déchets organiques : Collecte déchets organiques → Compostage (conditional)
### Sorties
- Nutriments : Compostage → Verger (conditional)
- Nutriments : Compostage → Serre safran (conditional)

## Déchets partenaires (`external_waste`)
Status / Statut: planned
### Entrées
- —
### Sorties
- Déchets organiques : Déchets partenaires → Collecte déchets organiques (planned)

## Nutriments externes (`external_nutrients`)
Status / Statut: planned
### Entrées
- —
### Sorties
- Nutriments : Nutriments externes → Préparation nutriments (planned)

## Hydroponie (`hydroponics`)
Status / Statut: planned
### Entrées
- Électricité : Gestion énergétique → Hydroponie (planned)
- Eau : Stockage eau → Hydroponie (conditional)
- Nutriments : Préparation nutriments → Hydroponie (conditional)
### Sorties
- Déchets organiques : Hydroponie → Collecte déchets organiques (planned)
- Produits : Hydroponie → Transformation (planned)
- Produits : Hydroponie → Restaurant (planned)
- Produits : Hydroponie → Boutique (planned)
- Connaissances : Hydroponie → Formation agricole (planned)

## Aquaponie (`aquaponics`)
Status / Statut: conceptual
### Entrées
- Électricité : Gestion énergétique → Aquaponie (planned)
- Eau : Stockage eau → Aquaponie (conditional)
- Nutriments : Aliments poissons → Aquaponie (planned)
### Sorties
- Déchets organiques : Aquaponie → Collecte déchets organiques (planned)
- Produits : Aquaponie → Transformation (planned)
- Produits : Aquaponie → Restaurant (planned)
- Produits : Aquaponie → Boutique (planned)
- Connaissances : Aquaponie → Formation agricole (planned)

## Aliments poissons (`fish_feed`)
Status / Statut: planned
### Entrées
- —
### Sorties
- Nutriments : Aliments poissons → Aquaponie (planned)

## Verger (`orchard`)
Status / Statut: planned
### Entrées
- Électricité : Gestion énergétique → Verger (planned)
- Eau : Stockage eau → Verger (conditional)
- Nutriments : Préparation nutriments → Verger (conditional)
- Nutriments : Compostage → Verger (conditional)
### Sorties
- Déchets organiques : Verger → Collecte déchets organiques (planned)
- Produits : Verger → Transformation (planned)
- Produits : Verger → Restaurant (planned)
- Produits : Verger → Boutique (planned)

## Serre safran (`saffron`)
Status / Statut: conceptual
### Entrées
- Électricité : Gestion énergétique → Serre safran (planned)
- Eau : Stockage eau → Serre safran (conditional)
- Nutriments : Préparation nutriments → Serre safran (conditional)
- Nutriments : Compostage → Serre safran (conditional)
### Sorties
- Déchets organiques : Serre safran → Collecte déchets organiques (planned)
- Produits : Serre safran → Transformation (planned)
- Produits : Serre safran → Restaurant (planned)
- Produits : Serre safran → Boutique (planned)

## Microalgues (`microalgae`)
Status / Statut: conceptual
### Entrées
- —
### Sorties
- —

## Transformation (`processing`)
Status / Statut: planned
### Entrées
- Électricité : Gestion énergétique → Transformation (planned)
- Produits : Hydroponie → Transformation (planned)
- Produits : Aquaponie → Transformation (planned)
- Produits : Verger → Transformation (planned)
- Produits : Serre safran → Transformation (planned)
### Sorties
- Déchets organiques : Transformation → Collecte déchets organiques (planned)
- Produits : Transformation → Conditionnement (planned)
- Produits : Transformation → Restaurant (planned)

## Conditionnement (`packaging`)
Status / Statut: planned
### Entrées
- Électricité : Gestion énergétique → Conditionnement (planned)
- Produits : Transformation → Conditionnement (planned)
### Sorties
- Produits : Conditionnement → Boutique (planned)
- Produits : Conditionnement → Marché (planned)
- Produits : Conditionnement → Boutique en ligne (planned)
- Produits : Conditionnement → Distribution locale (planned)

## Restaurant (`restaurant`)
Status / Statut: planned
### Entrées
- Électricité : Gestion énergétique → Restaurant (planned)
- Biogaz : Distribution biogaz → Restaurant (planned)
- Produits : Hydroponie → Restaurant (planned)
- Produits : Aquaponie → Restaurant (planned)
- Produits : Verger → Restaurant (planned)
- Produits : Serre safran → Restaurant (planned)
- Produits : Transformation → Restaurant (planned)
- Visiteurs : Visiteurs → Restaurant (planned)
### Sorties
- Eaux usées : Restaurant → Collecte eaux grises (planned)
- Eaux usées : Restaurant → Collecte eaux noires (planned)
- Déchets organiques : Restaurant → Collecte déchets organiques (planned)
- Services : Restaurant → Festival des cultures du monde (planned)

## Boutique (`shop`)
Status / Statut: planned
### Entrées
- Électricité : Gestion énergétique → Boutique (planned)
- Produits : Hydroponie → Boutique (planned)
- Produits : Aquaponie → Boutique (planned)
- Produits : Verger → Boutique (planned)
- Produits : Serre safran → Boutique (planned)
- Produits : Conditionnement → Boutique (planned)
- Visiteurs : Visiteurs → Boutique (planned)
### Sorties
- Déchets organiques : Boutique → Collecte déchets organiques (planned)
- Services : Boutique → Festival des cultures du monde (planned)

## Marché (`market`)
Status / Statut: planned
### Entrées
- Produits : Conditionnement → Marché (planned)
### Sorties
- —

## Boutique en ligne (`online`)
Status / Statut: planned
### Entrées
- Produits : Conditionnement → Boutique en ligne (planned)
### Sorties
- —

## Distribution locale (`distribution`)
Status / Statut: planned
### Entrées
- Produits : Conditionnement → Distribution locale (planned)
### Sorties
- —

## Tiny houses (`tiny`)
Status / Statut: planned
### Entrées
- Électricité : Gestion énergétique → Tiny houses (planned)
- Visiteurs : Visiteurs → Tiny houses (planned)
### Sorties
- Eaux usées : Tiny houses → Collecte eaux grises (planned)
- Eaux usées : Tiny houses → Collecte eaux noires (planned)
- Services : Tiny houses → Festival des cultures du monde (planned)

## Yourtes (`yurts`)
Status / Statut: planned
### Entrées
- Électricité : Gestion énergétique → Yourtes (planned)
- Visiteurs : Visiteurs → Yourtes (planned)
### Sorties
- Eaux usées : Yourtes → Collecte eaux grises (planned)
- Eaux usées : Yourtes → Collecte eaux noires (planned)
- Services : Yourtes → Festival des cultures du monde (planned)

## Coworking vert (`cowork`)
Status / Statut: planned
### Entrées
- Électricité : Gestion énergétique → Coworking vert (planned)
- Visiteurs : Visiteurs → Coworking vert (planned)
### Sorties
- Eaux usées : Coworking vert → Collecte eaux grises (planned)
- Eaux usées : Coworking vert → Collecte eaux noires (planned)

## Salle de séminaire (`seminar`)
Status / Statut: planned
### Entrées
- Électricité : Gestion énergétique → Salle de séminaire (planned)
- Connaissances : Formation agricole → Salle de séminaire (planned)
### Sorties
- Eaux usées : Salle de séminaire → Collecte eaux grises (planned)
- Eaux usées : Salle de séminaire → Collecte eaux noires (planned)

## Formation agricole (`training`)
Status / Statut: planned
### Entrées
- Électricité : Gestion énergétique → Formation agricole (planned)
- Connaissances : Hydroponie → Formation agricole (planned)
- Connaissances : Aquaponie → Formation agricole (planned)
- Connaissances : Gestion énergétique → Formation agricole (planned)
- Connaissances : HomeBiogas → Formation agricole (planned)
- Connaissances : Traitement des eaux → Formation agricole (planned)
- Visiteurs : Visiteurs → Formation agricole (planned)
### Sorties
- Eaux usées : Formation agricole → Collecte eaux grises (planned)
- Eaux usées : Formation agricole → Collecte eaux noires (planned)
- Connaissances : Formation agricole → Salle de séminaire (planned)
- Connaissances : Formation agricole → Agriculteurs externes (planned)
- Connaissances : Formation agricole → Activités familiales (planned)

## Résidence artistique (`artists`)
Status / Statut: planned
### Entrées
- Électricité : Gestion énergétique → Résidence artistique (planned)
- Visiteurs : Visiteurs → Résidence artistique (planned)
### Sorties
- Eaux usées : Résidence artistique → Collecte eaux grises (planned)
- Eaux usées : Résidence artistique → Collecte eaux noires (planned)
- Services : Résidence artistique → Festival des cultures du monde (planned)

## Espace événementiel (`events`)
Status / Statut: planned
### Entrées
- Électricité : Gestion énergétique → Espace événementiel (planned)
### Sorties
- Eaux usées : Espace événementiel → Collecte eaux grises (planned)
- Eaux usées : Espace événementiel → Collecte eaux noires (planned)
- Services : Espace événementiel → Festival des cultures du monde (planned)

## Activités familiales (`family`)
Status / Statut: planned
### Entrées
- Électricité : Gestion énergétique → Activités familiales (planned)
- Connaissances : Formation agricole → Activités familiales (planned)
- Visiteurs : Visiteurs → Activités familiales (planned)
### Sorties
- Eaux usées : Activités familiales → Collecte eaux grises (planned)
- Eaux usées : Activités familiales → Collecte eaux noires (planned)

## Festival des cultures du monde (`festival`)
Status / Statut: planned
### Entrées
- Visiteurs : Visiteurs → Festival des cultures du monde (planned)
- Services : Tiny houses → Festival des cultures du monde (planned)
- Services : Yourtes → Festival des cultures du monde (planned)
- Services : Restaurant → Festival des cultures du monde (planned)
- Services : Résidence artistique → Festival des cultures du monde (planned)
- Services : Espace événementiel → Festival des cultures du monde (planned)
- Services : Boutique → Festival des cultures du monde (planned)
### Sorties
- —

## Visiteurs (`visitors`)
Status / Statut: planned
### Entrées
- —
### Sorties
- Visiteurs : Visiteurs → Tiny houses (planned)
- Visiteurs : Visiteurs → Yourtes (planned)
- Visiteurs : Visiteurs → Coworking vert (planned)
- Visiteurs : Visiteurs → Formation agricole (planned)
- Visiteurs : Visiteurs → Résidence artistique (planned)
- Visiteurs : Visiteurs → Festival des cultures du monde (planned)
- Visiteurs : Visiteurs → Restaurant (planned)
- Visiteurs : Visiteurs → Boutique (planned)
- Visiteurs : Visiteurs → Activités familiales (planned)

## Agriculteurs externes (`farmers`)
Status / Statut: planned
### Entrées
- Connaissances : Formation agricole → Agriculteurs externes (planned)
### Sorties
- —

Aquaponie : boucle interne bassin → biofiltre → plantes → bassin. Microalgues : concept futur sans connexions validées.