# CivicQuest
Préparez votre examen civique (carte de séjour pluriannuelle, carte de résident, naturalisation).

## Questions
- La banque se trouve dans `questions.js` (plus de 1 000 questions, dont environ 150 mises en situation).
- Le champ `official` indique les listes officielles du ministère de l'Intérieur où figure l'intitulé : `nat` (naturalisation), `cr` (carte de résident), `csp` (carte de séjour pluriannuelle). Sans ce champ, la question est complémentaire. Les listes officielles ne publient que les intitulés, pas les réponses.
- Au lancement de chaque mode, une fenêtre permet de choisir les sources de questions (toutes, ou une ou plusieurs listes). Les sources choisies sont enregistrées avec la partie sauvegardée et avec la session (colonne `sources` de la table `sessions`, NULL pour les parties antérieures, comptées comme « Toutes les sources ») ; le classement peut être filtré par source. La source s'affiche après chaque réponse.
- `timeline.js` contient la frise chronologique de l'écran « Mémo » : chaque événement (`d` clé de tri, `label`, `title`, `text`, `key` pour les dates clés en rouge) est relié aux questions qui en parlent (`q`), ce qui permet de filtrer la frise par source ; `q` vide = repère complémentaire.
- Le mode « Mes erreurs » reprend sans chrono les questions ratées ; une bonne réponse les retire de la liste (table Supabase `mistakes`).
- Les examens reprennent la répartition officielle de 40 questions : 28 de connaissance et 12 mises en situation.
  - Principes et valeurs : 11 questions, dont 6 mises en situation.
  - Institutions : 6 questions.
  - Droits et devoirs : 11 questions, dont 6 mises en situation.
  - Histoire, géographie et culture : 8 questions.
  - Vivre en société : 4 questions.
- Les questions les moins vues sont proposées en priorité. Les réponses sont mélangées et la bonne réponse est répartie équitablement entre A, B, C et D.
- Pour vérifier la banque après une modification :

```bash
node tools/check-questions.js --warn
```

## Comptes (Supabase)
- On se connecte avec son nom d'utilisateur, ou avec son email une fois qu'on en a ajouté un dans « Mon compte ».
- « Mon compte » permet de changer d'email, de mot de passe et de nom d'utilisateur, et de supprimer son compte.
- « Mot de passe oublié » n'est possible que pour les comptes qui ont un email réel.
