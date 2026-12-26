# Notes de mise à jour

## Unreleased

### Corrections

- Sur Mac, quand Multifus se lançait au démarrage de l’ordinateur, il prenait le clavier à la fenêtre où vous étiez. Il démarre maintenant sans vous déranger.

## 0.4.2 - 2026-12-23

### Corrections

- Depuis macOS 27.3, le bouton « Demander l’autorisation » ne faisait plus rien. Il ouvre maintenant la bonne page des réglages, et Multifus vous dit quoi choisir.
- Un Mac qui n’autorisait que Dofus faisait clignoter Multifus entre « autorisé » et « refusé ». Un bandeau vous dit désormais ce qui manque.

## 0.4.1 - 2026-12-03

### Corrections

- Depuis la mise à jour 1.50 de Dofus, l’AutoFocus ne ramenait plus aucune fenêtre devant vous. Votre tour de combat, un échange ou un message privé ramènent de nouveau le bon personnage.
- Sur Windows, la mise en route et les questions fréquentes vous envoyaient chercher « Dofus 1 » dans les Paramètres. Le jeu s’y appelle « DOFUS Retro » depuis la 1.50, et Multifus le nomme ainsi.
- Un message privé qui parlait de jouer passait pour votre tour de combat, et n’arrivait pas sur le téléphone. Il est maintenant traité comme un message privé.

## 0.4.0 - 2026-10-25

### Nouveautés

- Les notes : une petite fenêtre au-dessus du jeu pour garder un prix de l’HDV, une recette ou le pseudo croisé tout à l’heure, partagée par tous vos personnages. Elle s’ouvre prête à écrire avec Ctrl+Maj+N ou depuis le menu de l’icône, garde le gras et les listes, et retrouve votre texte et sa place au prochain lancement. Pendant que vous écrivez, l’AutoFocus et vos raccourcis changent de personnage sans vous couper la phrase.

### Améliorations

- Multifus n’installe plus ses mises à jour lui-même. Quand une version sort, un bandeau vous mène à la page de téléchargement du site, et vos réglages restent.
- Les Textes rapides disparaissent : Ankama assimile l’écriture automatique dans le tchat de Dofus à une macro. Vos phrases et leurs raccourcis sont effacés.
- Le menu de l’icône dit maintenant « Activer les messages privés sur le téléphone » et « Désactiver les messages privés sur le téléphone », au lieu d’un « Ne plus les recevoir » qu’on ne comprenait pas. L’interrupteur de l’écran Messages privés prend le même nom.
- La mise en route décrit maintenant le Déplacement rapide tel qu’il marche : un clic par personnage, puis la fenêtre Dofus du personnage suivant passe devant.

### Corrections

- Les bandeaux d’information cachaient le titre de l’accueil. Ils se placent maintenant tout en haut de Multifus.

## 0.3.0 - 2026-09-27

### Nouveautés

- Une mise à jour prête s’annonce dans un bandeau en haut de Multifus, et en tête du menu de l’icône avec une pastille orange. Une fois installée, Multifus vous mène à son patch note.

### Améliorations

- Les écrans s’affichent d’un coup quand vous choisissez un menu, sans animation d’arrivée.
- Sur l’accueil, les têtes de vos personnages ne se posent plus à chaque retour, seulement quand un nouveau personnage arrive.
- La mise en route fait apparaître ses textes en fondu, sans les faire glisser.

### Corrections

- Les textes de Multifus bougeaient d’un pixel tout seuls sur Windows, quand vous changiez d’écran ou passiez la souris sur un bouton. Ils restent maintenant bien en place.

## 0.2.0 - 2026-09-25

### Améliorations

- Le tableau des runes suit la fenêtre de Dofus à 60 FPS quand vous la déplacez. C’est bien plus fluide.
- Le menu de l’icône grise les boutons qui ne marchent pas sans personnage connecté.
- Par défaut, la bannière du Déplacement rapide se pose maintenant en haut à gauche de l’écran.
- « Est-ce que tout marche ? » n’est plus dans le menu de l’icône ni dans les raccourcis. Vous le trouvez dans les Paramètres.
- Multifus s’ouvre 1,5 fois plus vite quand vous le lancez. Il ne charge plus que l’écran d’accueil avant de s’afficher.

### Corrections

- Le tableau des runes ne s’affichait que si la fenêtre de Dofus était au premier plan. Il reste maintenant visible.
- Fermer Dofus ferme aussi son tableau des runes.
- Corrige la position de départ du tableau des runes, en haut à droite. Il s’ouvre désormais au milieu de la fenêtre de Dofus.
- Sur Windows, l’étape des notifications vous demandait de cocher Multifus dans une liste où il n’apparaît jamais. Elle montre maintenant le bon interrupteur.
- La fenêtre de Multifus pouvait passer en plein écran, où elle n’a rien à faire. Le bouton pour l’agrandir est maintenant désactivé.
- Un clic droit dans Multifus ouvrait le menu d’un navigateur web, et F5 rechargeait la fenêtre. Les deux ne font plus rien.
- À l’ouverture, Multifus affichait un instant « Autorisation manquante » sur un écran sans décor. Il s’ouvre maintenant directement sur le bon écran.

## 0.1.0 - 2026-09-23

### La première version

- Multifus amène devant vous la fenêtre du personnage qui joue sur Dofus Retro. Gratuit, sans compte, sans publicité, et le code est public.
- Mac et Windows le jour même, en français, en anglais et en espagnol.
- Les mises à jour suivantes s’installent depuis le logiciel, en un clic.

### AutoFocus

- La fenêtre du personnage qui joue passe devant dès le début de son tour.
- Échange, groupe, guilde, message privé, défi, craft, percepteur attaqué : vous choisissez les déclencheurs.
- Un personnage rangé dans le Dock ou dans la barre des tâches repasse devant vous.

### Roue des personnages

- Vous maintenez une combinaison, la roue s’ouvre au milieu de l’écran, vous visez une tête et vous lâchez.

### Déplacement rapide

- Vous allumez le Déplacement rapide, vous cliquez là où vous voulez aller, et c’est le personnage suivant qui arrive devant vous.

### Tableau des runes

- Le tableau des poids de runes se pose par-dessus la fenêtre du jeu, à la touche que vous avez choisie.

### Messages privés

- Vos messages privés de Dofus Retro arrivent sur votre téléphone par Telegram, dans la seconde. Vous savez aussi quel personnage vient d’être déconnecté.

### Textes rapides

- Vous rangez une phrase sous une combinaison de touches. Dans le jeu, vous appuyez, et elle s’écrit dans votre champ de discussion.

### Mac et Windows

- Sur Mac, une application vérifiée par Apple, sans clic droit ni réglage de sécurité à contourner, sur Mac Intel comme Apple Silicon.
- Sur Windows 10 et 11, chaque personnage prend son bouton dans la barre des tâches, avec son pseudo et sa tête de classe.
