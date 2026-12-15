# 日記 (nikki-app)

Petit journal quotidien en japonais, installable sur téléphone (PWA).
Écriture, sauvegarde locale, historique, réglages, et correction par l'API Claude
(version plus naturelle, erreurs expliquées en japonais N4-N3, points de grammaire,
furigana filtrés selon un seuil de niveau).

## Écrans

Barre du bas : Écrire, Historique, Stats, Exercices, Mémos, Réglages.

- **Mémos** (S8.6, `src/pages/MemoPage.tsx`) : trois fiches de cours repliables, à relire sans réseau ni appel à l'API : « Qui fait pour qui ? » (てあげる, てくれる, てもらう et leurs formes polies, particules を / に / の, demander un service), « Transitif ou intransitif » (paires courantes) et « Conjuguer selon le groupe ». L'appli se souvient des fiches ouvertes. Le bouton « S'entraîner (5 questions) » de la première fiche lance une série en plein écran ; les deux autres renvoient aux étapes de la séance.
- **Stats** a trois onglets en haut de l'écran (Progrès, Bilans, Succès ; le dernier ouvert est mémorisé), chaque section est un bloc :
  - **Progrès** : « Jours écrits » (jours, jours de suite, 文字, fautes pour 100 文字, mots utilisés), « Mois par mois », « Formats du mois », « Erreurs par type »
    (avec les fautes semaine par semaine), puis « Mots du jour » et « Grammaire » repliés. Le « ? » de chaque bloc explique le calcul en une phrase.
  - **Bilans** : « À travailler cette semaine » en tête (voir ci-dessous), puis le bilan de la semaine, replié (titre, période, et deux liens discrets « Refaire le bilan » et « Copier pour Claude » ; déplié, il
    commence par ce qui progresse, puis ce qui revient, puis le point à viser), puis le bilan du mois : quatre cartes de chiffres (jours écrits,
    caractères par entrée, fautes pour 100 caractères, mots du jour) comparées au mois d'avant, les fautes par type en barres (ce mois-ci / avant) et
    trois listes (réussis pour la première fois, à revoir puis réussis, encore à revoir). Une flèche de progrès est verte ; une baisse reste grise, jamais rouge.
  - **Succès** : les succès gagnés et à venir, dans un bloc.
- **Écrire** : après la correction, deux blocs. « Correction » (rose) est ouvert d'un tap ; replié, il garde l'encouragement (marqué d'une pastille 褒) et un résumé
  (« 2 erreurs · 1 ○ 1 △ »). Déplié : les erreurs d'abord, avec leurs explications dépliées, puis la version plus naturelle, puis la grammaire
  (repliée ; un tap sur la ligne « Grammaire » l'ouvre). « Pour continuer » (3ᵉ couleur) range en lignes « Réécrire sans regarder », la révision éclair
  et la conjugaison éclair ; il disparaît s'il n'y a rien à proposer.
- **Historique** : un bloc « En chiffres » (entrées, jours de suite, record, points de grammaire placés), le souvenir « Il y a un mois, tu
  écrivais… » (voir ci-dessous), puis les entrées rangées par mois (le mois le plus récent est ouvert, les autres repliés). Chaque entrée
  montre deux lignes de texte, une pastille 添 si elle est corrigée et son nombre de caractères ; un tap l'ouvre en entier.
- **Exercices** : une seule page, **la séance du jour** (voir ci-dessous). Dessous, un bloc replié « Ma conjugaison » (活用) : verbes de ton deck, formes débloquées, barre « Prochaines formes » avec « Tout débloquer maintenant », verbes qui résistent, verbes retirés (« les remettre »). Un tap depuis « À travailler cette semaine » arrive sur la séance (`src/components/ConjProgress.tsx`, `src/components/ExerciseBlock.tsx`). Depuis S18.26, il n'y a plus ni « Autres exercices » ni « J'ai 2 minutes ».
- **Réglages** en quatre blocs de lignes compactes « libellé … valeur › » (un tap déplie le réglage dessous, un seul à la fois) :
  Écriture (difficulté, furigana, ordre de la correction, niveaux estimés, apparence, couleurs), Cartes Anki (paquets activés, réimporter), Claude (clé API, modèles, mode de
  correction, échanges par correction, consommation ; plié par défaut, ouvert tant qu'il n'y a pas de clé, jauge du mois toujours visible)
  et Sauvegarde (exporter, importer, dernière sauvegarde). Tout en bas, le **numéro de version** de l'appli
  (« Version 34 · 24/11/2026 17:30 · abc1234 » : nombre de commits, date de construction à l'heure de Paris, code court du commit),
  pour savoir si le téléphone a bien reçu la dernière mise à jour. Calculé à la construction (`vite.config.ts`, `src/version.ts`) ;
  le déploiement GitHub récupère tout l'historique (`fetch-depth: 0`) pour que le compte soit juste.

### Un seul bloc « Format du jour » (S5.6a)

Il n'y a plus de bouton « Besoin d'une idée ? » ni de bloc « Thème du jour » séparé : tout ce qui aide à écrire est dans le bloc « Format du jour » (pastille 形, chevron et menu « ⋯ »). Dedans : le format (nom, consigne), la mise en situation et les amorces, puis un coin « Pour t'aider » (pastille 助, replié par défaut avec une ligne « point de grammaire · 3 mots ») qui contient le point de grammaire (文法), les trois mots (単語) et, sur demande, le défi de traduction (訳). Le choix plié ou déplié du bloc (`nikki-format-open`) et du coin « Pour t'aider » (`nikki-aide-open`) est gardé d'une fois sur l'autre. Un jour de journal libre, le sujet du jour est montré en grand à la place de la mise en situation.

### Tampons de professeur

Comme sur les copies au Japon : un tampon rouge encre, un peu de travers, posé sans bruit ni message (aucune notification). Jamais choisi d'après le
nombre de fautes, et il ne s'enlève jamais : le meilleur tampon gagné est gardé dans l'entrée (champ facultatif `stamp`, comptabilisé à chaque
enregistrement, `src/stamps.ts`). Un seul grand tampon par entrée, le plus beau gagne :
- **がんばりました** : deux phrases écrites (ou 20 caractères) ;
- **よくできました** : la correction juge le point de grammaire du jour bien employé ;
- **花丸** : en plus, au moins un mot du jour est employé ;
- **二分** : en haut de l'écran Exercices, quand la séance du jour est faite.
Écrire montre le tampon en haut à droite du texte, juste sous le thème du jour (il peut recouvrir légèrement le texte), une fois l'entrée corrigée ; l'Historique le montre dans l'entrée ouverte et marque les entrées corrigées d'un petit sceau 添.
Les anciennes sauvegardes s'importent sans rien changer (pas de champ `stamp` : il se calcule à la prochaine ouverture de l'entrée).

### Couleurs et blocs

Chaque section est un bloc au cadre fin et neutre, avec une petite pastille colorée : vert = écrire (題, 書), rose = correction, 3ᵉ couleur = s'entraîner
(復習, 助詞, 活用, 自他), gris = réglages. Seule la pastille porte la couleur ; le texte reste noir. Réglages → Couleurs propose « De saison » (par défaut) et trois
palettes de pastilles : « Matcha et sakura », « Fruits » et « Canard » ; le choix s'applique tout de suite, en clair comme en sombre.

**Thèmes de saison** : « De saison » change le papier, les encres et un petit décor, jamais les textes. Décembre : « Kotatsu こたつ ». Janvier : « Shōgatsu 正月 » (S14.5). Février : « Setsubun 節分 » (S14.7), qui reste tant qu'aucun autre mois n'a son thème (mars à novembre compris).
Un mois sans thème garde le dernier paru. Une palette choisie à la main reste jusqu'au prochain thème du mois. L'Historique habille chaque mois de son propre thème (S14.6, attribut `data-month-season`, `monthThemeFor` dans `src/themes.ts`) sauf si une palette choisie à la main est en vigueur ; les autocollants gagnés y sont montrés à côté de chaque entrée. Réglages enregistrés : `palette`
et `paletteMonth` (facultatifs), donc les anciennes sauvegardes s'importent sans rien changer. Ajouter un mois : une entrée dans
`src/themes.ts` et un fichier `src/seasons/<id>.css` importé dans `src/main.tsx`. Code : `src/components/Block.tsx`,
le bleu des anciens écrans a disparu (liens, anneau du jour, notes : encre neutre des palettes) ; variables de couleur au début de `src/styles.css`, application sur `<html data-palette>` dans `index.html` (avant le premier affichage) et `src/App.tsx`.

## Correction

1. Réglages → colle ta clé API Claude (elle reste sur le téléphone).
2. Écrire → Corriger. La correction s'affiche sous le texte et se retrouve dans l'historique.
3. Sans réseau, la demande attend : elle part à la prochaine ouverture de l'appli avec du réseau.

Une réponse coupée ou sans liste des fautes est redemandée une fois, puis signalée comme incomplète : elle n'est jamais enregistrée comme « aucune faute ». Une liste vide alors que la version naturelle réécrit le texte est aussi redemandée une fois.

La correction commence par un encouragement en français qui cite une phrase réelle de l'entrée (`praise`). Chaque faute s'affiche repliée (« avant → après ») ; un tap la déplie en trois blocs : pourquoi c'est faux, dans quel contexte c'est impossible, dans quel autre cas l'employer. Les blocs sans objet sont omis, et « Tout déplier » ouvre toutes les fautes d'un coup. Les anciennes corrections (commentaire en japonais, une seule explication) s'affichent toujours.

L'appel se fait depuis le navigateur vers `api.anthropic.com`, avec la réponse imposée
sous forme d'outil (`submit_correction`, voir `src/api.ts`). Les textes japonais de la
réponse contiennent un balisage `{漢字|かんじ|N4}` que `src/furigana.tsx` transforme en
furigana selon le réglage.

### Ordre de la correction (S1.2)

Réglages → Écriture → « Ordre de la correction » : Erreurs d'abord (comme avant, par défaut), Version plus naturelle d'abord, ou Grammaire d'abord. Ce que tu as réussi (l'encouragement) reste toujours tout en haut. Le réglage joue sur toutes les corrections affichées (Écrire et Historique), dès la prochaine ouverture. Champ facultatif `fixOrder` dans les réglages ; absent = erreurs d'abord (`src/types.ts`, `src/components/CorrectionView.tsx`).

### Niveaux estimés (S2.6)

Sous l'encouragement, « Niveau de ce texte » donne un repère N5 à N1 pour la grammaire, le vocabulaire et le naturel du texte tel qu'il a été écrit, demandé dans le même appel que la correction. Un texte trop court n'a pas de niveau. Réglages → Écriture → « Niveaux estimés » les masque (ils restent demandés et gardés). Champ facultatif `correction.levels` : absent = ancienne correction (rien d'affiché), `null` = texte trop court. Code : `src/components/LevelEstimate.tsx`, `src/api.ts`.

### Ce qui n'est pas compté comme faute

Ponctuation, espaces, largeur des caractères et fautes de frappe évidentes, dont un kanji sorti du clavier à la place d'un kana (涼しく手). Un passé ou une forme en て mal formés (眠た → 眠った) sont des fautes. Le téléphone filtre en plus les cas certains (`src/trivial.ts`).

### Relances pour les furigana (S3.6)

Si des kanji à lire arrivent sans furigana, la correction est redemandée une fois. Ces appels sont comptés à part chaque mois et affichés dans Réglages → Budget du mois.

## Idées du jour

À l'ouverture de l'écran Écrire, l'appli tire toute seule un point de grammaire N4, N3 ou N2 (selon Réglages → Difficulté) à placer (avec exemple) et trois mots de vocabulaire. Ils vont avec le format du jour (voir « Grammaire et mots selon le format ») et restent les mêmes toute la journée, même si tu rouvres l'appli. Rien n'est créé tant que tu n'as rien écrit : le tirage est gardé dans l'entrée avec ta première ligne. Le menu discret « ⋯ » (en haut à droite du bloc) propose « Changer la grammaire » et « Changer les mots » (ne changent que cette partie, dans la logique du format, et ne reprennent pas ce qui vient d'être proposé), « Sans grammaire ni mots » (ou « Remettre grammaire et mots ») et « Tout changer » (une autre grammaire et d'autres mots). Le contenu est dans `src/prompts/data.ts` et `src/prompts/more.ts` (une centaine de points N4, N3 et N2)
(à compléter librement, le balisage `{漢字|かんじ}` est le même que pour la correction) ;
`src/prompts/pick.ts` choisit en évitant les points déjà vus dans les 14 dernières entrées.
Le point visé est transmis à la correction, qui dit s'il a été bien employé.

### Grammaire et mots selon le format (S5.6b)

Chaque jour, quel que soit le format, le point de grammaire et les trois mots sont logiques pour lui : une lettre reçoit des formules polies, des demandes, des projets ; un avis, de quoi donner son opinion, comparer, recommander ; un dialogue, de la langue parlée ; une description, des formes pour décrire ; une opinion, de quoi argumenter et nuancer ; le journal libre garde le tirage d'après le sujet du jour. Les listes de points par format sont dans `src/prompts/format-pools.ts`. Les mots viennent d'abord du texte du jour (trois mots écrits à la main pour chaque texte de la banque, `words` dans `src/prompts/situations.ts`), complétés par un mot de ton deck Anki quand il y en a un (le premier tirage garde donc deux mots du texte et un mot du deck), puis par des thèmes de vocabulaire qui vont avec le format. Le point visé du bilan et les points jamais bien employés passent en priorité quand ils vont avec le format. Aucun appel à l'API : 0 €.

### Écrire à une main

Sur l'écran Écrire, le compteur et le bouton « Corriger » sont dans une barre fixe en bas, juste au-dessus des onglets : ils restent
sous le pouce même quand la page défile. Quand le clavier du téléphone est ouvert, les onglets s'effacent et la barre reste
au-dessus du clavier ; dès que le clavier se ferme (même avec le geste « retour »), les onglets reviennent.
Tout ce qui se touche sur cet écran (pastilles de la semaine, carte « Idée du jour », « 思い出 », « Photos et autocollants »,
menu « ⋯ ») fait au moins 44 px.

### Sans grammaire ni mots
Dans le menu « ⋯ » du « Format du jour », « Sans grammaire ni mots » masque le coin « Pour t'aider » pour la journée ; « Remettre grammaire et mots » (même menu) le ramène. Ce jour-là, les mots n'entrent pas dans les statistiques et la correction ne reçoit que le format.

### Retour arrière
Le geste « retour » d'Android revient à l'écran précédent (onglet ou entrée ouverte depuis l'Historique) au lieu de quitter l'appli.

### Aide (« Besoin d'aide ? »)

Un bouton « Aide » est dans la barre du bas, entre le compteur et « Corriger » (la barre disparaît quand l'entrée est déjà corrigée et que le texte n'a pas changé : elle revient dès que tu modifies le texte). Il ouvre une feuille de quatre lignes (jamais évaluées, jamais d'effet sur ton texte) :

- **訳 Comment dit-on… ?** : tu écris une phrase ou une expression en français (200 caractères au plus) ; Claude rend une à trois façons de la dire en japonais, avec la lecture et un niveau approximatif (« N4 · poli », « N3 · plus soutenu »). « Ajouter à l'entrée » place la phrase à la fin de ton entrée (sur une nouvelle ligne si l'entrée n'est pas vide), curseur après, et ferme la feuille.
- **困 Je bloque** : en deux étapes, à ton rythme. Étape 1 : une question guidée en français. Étape 2 : une amorce en japonais avec son sens. « Écrire à partir de là » l'ajoute à ton entrée ; « Arrêter » ferme tout sans toucher au texte, à chaque étape. Un seul appel à l'ouverture donne la question et l'amorce : l'étape 2 est locale. La fin de ton entrée sert de contexte pour ne pas répéter ce que tu as écrit.
- **帳 Mes expressions** (S4.4) : les phrases gardées d'un tap sur « Garder » dans « Comment dit-on… ? » (« Gardée ✓ » ; un second tap l'enlève). Les plus récentes en premier, avec ta phrase en français ; recherche dans le français (sans tenir compte des accents), le japonais et la lecture ; « Ajouter à l'entrée » ; « Retirer », avec « Annuler » tant que la banque reste ouverte. Aucun appel API. Elles sont dans la sauvegarde (champ facultatif `phrases`) ; à l'import, les deux listes sont réunies. Code : `src/phrases.ts`.
- **書 Amorces de phrase** (seulement tant que l'entrée est vide) : ouvre la rangée d'amorces d'avant (début de phrase en japonais, sens en français), adaptées au thème du jour. Un tap insère l'amorce, place le curseur à la fin et referme la rangée. Les amorces sont dans `src/prompts/starters.ts` : aucun appel API.

Les appels utilisent le modèle léger d'abord, puis le modèle principal s'il échoue ou si sa réponse est coupée ou vide, et sont comptés dans le mois (« coups de pouce » et « Comment dit-on… ? » dans Réglages → consommation). Sans clé API, sans réseau ou en cas d'échec : un message lisible, le texte reste intact. Seules les expressions que tu gardes sont enregistrées. Code : `src/components/HelpSheet.tsx`, `src/unblock.ts`, `src/say.ts`, `src/aiTool.ts`.

### Lien entre sujet, mots et grammaire

- Les mots de ton deck sont choisis en priorité s'ils ont un rapport avec le sujet du jour (mots-clés français et kanji par thème, `src/prompts/themes.ts`).
- Le défi de traduction n'est plus demandé tout seul : il faut toucher « Voir un défi de traduction » dans « Pour t'aider » (seulement avec une clé API). Claude écrit alors un défi qui relie la grammaire et les mots du jour (`src/link.ts`, outil `submit_link`) ; il se garde avec l'entrée, et le même bouton permet de le redemander s'il a échoué ou si tu étais hors ligne. Il n'y a plus de phrase d'exemple « Tout ensemble » (retirée au Sprint 5, les anciennes ne sont plus affichées).
- Les mots du jour sont cochés pendant que tu écris (`src/words.ts`, la forme conjuguée compte). Les statistiques gardent combien de fois chaque mot a été proposé et employé ; ceux jamais employés reviennent plus souvent, ceux déjà employés moins.

### Une question sur la correction

Sous une correction ouverte, le bouton « Une question ? » ouvre un fil (dans une faute dépliée, « Une question sur cette faute ? » l'ouvre avec la faute rappelée en haut ; le « × » la retire pour poser une question sur toute la correction). Tu poses ta question en français (300 caractères au plus) ; Claude connaît ton entrée, la version plus naturelle, les fautes corrigées et la grammaire, et répond en français avec jusqu'à trois exemples japonais (furigana selon ton niveau) et leur sens. Les échanges déjà faits sont renvoyés à chaque question pour que la suite ait du sens.

- Le fil compte au plus 3 échanges par correction (compteur « Échange 2 sur 3 »). Au dernier, une phrase explique que le plafond garde les coûts bas, avec un lien vers Réglages. Réglages → « Échanges par correction » (de 1 à 5, 3 par défaut) ; si tu l'abaisses sous le nombre d'échanges déjà faits, tu peux les relire mais plus en ajouter.
- Le fil est rangé dans la correction de l'entrée (`correction.thread`) : il suit la sauvegarde et la restauration, jamais la clé API. Plus tard (Écrire ou Historique), il se relit replié : « Questions sur cette correction · 3 échanges ». Refaire la correction repart d'un fil vide.
- Modèle léger d'abord, modèle principal s'il échoue ; chaque appel est compté dans le mois (« questions sur la correction »). Sans clé API, le bouton n'est pas proposé. En cas d'échec ou sans réseau : un message lisible, la question reste dans le champ et aucun échange n'est compté.
- Code : `src/components/CorrectionThread.tsx`, `src/ask.ts` (requête), `src/thread.ts` (enregistrement).

### Après la correction

Sous la correction, le bloc « Pour continuer » (lignes qui se déplient une par une) : « Réécrire sans regarder » (la phrase bonus n'est plus demandée à Claude ni affichée ; le champ `bonus` des anciennes corrections est conservé tel quel) ; une « révision éclair » : une question tirée de tes fautes des autres jours ; la conjugaison éclair quand elle est débloquée (`src/components/AfterCorrection.tsx`, même historique que le quiz des Stats).

### Succès

Un troisième onglet de Stats, « Succès », liste 20 petites victoires (catalogue validé : décision D31) : jours écrits, séries, caractères, points de grammaire bien placés, premier bilan, quiz, conjugaison, page décorée… Chaque succès débloqué montre sa date ; chaque succès à venir montre sa condition et ta progression (« 26 / 30 »). Rien ne se calcule hors de tes données : tout vient des entrées, bilans, quiz et conjugaisons déjà gardés (`src/achievements.ts`, fonction pure testée sur ta vraie sauvegarde).

- Un succès débloqué ne se perd jamais, même si une série se met en pause ou si une entrée est supprimée (déblocages gardés dans les réglages, hors sauvegarde).
- À la première ouverture et après une restauration de sauvegarde, les succès déjà mérités sont attribués sans célébration.
- Les dates des succès « quiz » et « conjugaison » sont approchées (le dernier jour de réponse), faute d'historique réponse par réponse.

### Célébration d'un succès

Quand un nouveau succès se débloque, une carte discrète s'affiche une fois : « Succès débloqué », son nom et sa condition. Elle se ferme d'un tap ou seule au bout de 4 secondes, ne s'affiche jamais pendant que tu tapes (elle attend que tu quittes le champ), passe en file s'il y en a plusieurs, et reste immobile si le téléphone réduit les animations (`src/components/Celebration.tsx`).

### Correction courte ou complète

Réglages → Correction. « Complète » (par défaut) : chaque faute avec ses explications, l'encouragement, la grammaire bien placée et à revoir. « Courte » : l'encouragement, la faute, sa correction et une phrase d'explication, plus les points bien employés ; elle ne demande plus le contexte, l'autre emploi ni les points à revoir, et demande une réponse plus petite. Le choix s'applique à la prochaine correction ; les anciennes gardent leur forme. Le coût d'une correction et le coût mensuel (une par jour) sont affichés pour les deux choix : mesurés d'après ta consommation dès 2 appels de chaque sorte, estimés avant (complète ≈ 0,027 $, courte ≈ 55 % de cela). Les corrections courtes sont comptées à part dans le Budget du mois.

### Série douce

Règle (décision D27) : un jour sans entrée ne change rien ; deux jours entiers de suite sans entrée mettent la série « en pause » (le nombre est gardé et affiché). La prochaine entrée repart à 1. Le record n'est jamais effacé et aucun message ne parle d'échec. Seuls les jours écrits comptent. Le calcul est dans `streakInfo` (`src/stats.ts`) ; la mention « en pause » apparaît sur Stats et Historique, et Stats affiche « record N » quand la série en cours est plus courte.

### Message de reprise

Après une pause (au moins deux jours sans entrée), l'écran Écrire affiche une seule fois par retour : « Content de te revoir. Deux phrases suffisent pour aujourd'hui. » Il ne compte pas les jours manqués. « Écrire deux phrases » met le curseur dans l'entrée, « Plus tard » le range ; il reste en place pendant qu'on écrit pour que l'écran ne saute pas (`src/components/WelcomeBack.tsx`, mémorisé hors sauvegarde dans localStorage).

La date en tête de page tient en deux lignes (S18.27) : le jour du mois, puis le jour de la semaine.

### Écrire un jour passé

Déjà possible (flèches de date, jours de la semaine, balayage) : l'entrée est enregistrée sous la date choisie, garde son vrai moment d'écriture (`createdAt`) et comble le trou dans la série et les statistiques. Rien n'est affiché pour distinguer ces entrées pour l'instant.

### Série et grammaire placée

L'écran Écrire montre les sept derniers jours (l'autocollant gagné les jours écrits, S7.13, ou un rond plein s'il n'y en a pas ; tasse de thé = jour de repos ; rond vide = aujourd'hui ; toucher un jour l'ouvre) et le nombre de pages du mois en cours, sans série (S7.7). Le succès « Rattrapage » n'est plus proposé ; déjà obtenu, il reste. L'Historique ajoute le record et le nombre de points de grammaire jugés « bien employés » par les corrections (`src/stats.ts`). Les idées du jour proposent trois fois plus souvent un point jamais bien employé.

### Statistiques

**Mon cap (S7.5)** : tout en haut de Progrès, un cap facultatif pour la semaine (du lundi au dimanche) : écrire N jours, faire N séances d'exercices ou corriger N entrées, N de 1 à 7. Les places se remplissent avec l'autocollant du jour quand il existe, ou un rond plein ; une fois le cap atteint, un tampon hanamaru et « Cap atteint : … ». Le lundi, la semaine repart à zéro (« Nouvelle semaine ») sans garder la précédente ; « Retirer ce cap » à tout moment. « Séances » compte les jours où une séance est terminée ; « corriger » compte les entrées dont la correction date de la semaine. Le cap est rangé dans les réglages (`cap`) et dans la sauvegarde (champ facultatif `cap`, le cap déjà choisi sur le téléphone l'emporte à l'import). Code : `src/cap.ts` (calcul pur), `src/components/CapBlock.tsx`.

L'onglet Stats (`src/pages/StatsPage.tsx`) résume l'écriture (jours, série, caractères), les caractères par mois, les erreurs par type avec leur évolution semaine par semaine (fautes pour 100 caractères, jours écrits), les mots du jour employés, et la grammaire bien placée ou à revoir. Tout est calculé sur le téléphone à partir des entrées et des corrections.

### Formats du mois (S5.4c)

Dans Stats → Progrès, sous « Mois par mois » : le nombre d'entrées du mois pour chaque format utilisé, le plus fréquent d'abord. Un format pas utilisé n'apparaît pas ; une entrée sans format compte en « Journal libre ». Les flèches remontent jusqu'au mois de la première entrée. Aucun appel à l'API (`formatStats` dans `src/stats.ts`).

### À travailler cette semaine (S12.2)

En tête de Stats → Bilans : trois pistes au plus, tirées des corrections des 7 derniers jours, une par exercice, la plus fréquente d'abord, chacune avec ta phrase la plus récente et sa correction. Une paire transitif / intransitif confondue mène à cet exercice, une faute de particule aux particules, une faute de conjugaison à la conjugaison (seulement si un deck donne des verbes), le reste à « Revoir mes erreurs » (dès 3 fautes corrigées). Un tap ouvre l'onglet Exercices, sur la séance du jour. Les fautes retirées ne comptent pas. Calculé sur le téléphone, sans appel à l'API (`src/plan.ts`).

### Bilan de la semaine

Dans l'onglet Stats, « Faire le bilan » envoie à Claude les entrées des 7 derniers jours (texte, erreurs relevées, comparaison avec les trois semaines d'avant) et rend : un résumé, les erreurs qui reviennent, ce qui progresse, et un point de grammaire à viser (`src/review.ts`). Les bilans sont gardés sur le téléphone (les 12 derniers). Le point visé devient la première idée du jour pendant 3 jours, ou jusqu’à ce qu’il ait été bien employé une fois.

### Revoir ses erreurs (quiz)

Dans Exercices : 5 questions tirées des erreurs corrigées. Ta phrase s'affiche avec le passage fautif souligné (et la phrase précédente quand la faute couvre toute la phrase) ; tu la corriges de tête ou dans le champ facultatif (réponse identique, en kanji ou en kana : « Exactement ça ! » ; rien n'est enregistré), « Voir la correction » montre la phrase avec toutes ses fautes corrigées (celle de la question en vert, sans les fautes retirées) et l'explication, puis tu te notes « Pas encore » ou « Je l'avais » (`src/components/SelfCheckCard.tsx`). Aucune réponse à choisir. **Les fautes des 7 derniers jours passent en premier** (jour de l'entrée la plus récente où la faute apparaît) ; une faute récente déjà réussie aujourd'hui ne passe plus devant. Quand il n'y a plus de faute récente, le tirage est celui d'avant : types d'erreurs fréquents et erreurs ratées en priorité, celles réussies hier moins (`src/quiz.ts`, `buildQuiz` avec `recentFrom`). Même règle dans la carte « après la correction » et dans « J'ai 2 minutes ». Aucun appel à l'API.

### Exercices de particules

Dans Exercices : 10 questions « quelle particule ? ». Les fautes de particule corrigées dans tes entrées passent en premier (`src/particles.ts` repère la particule changée par la correction) ; le reste vient d'une liste d'une trentaine de verbes à particule fixe (`会う → に`, `緊張する → に`…), à compléter dans ce même fichier. Les réponses alimentent le même historique que le quiz.

### Retirer une question

Sous chaque question du quiz, des exercices et de la révision éclair : « Retirer cette question ». Elle ne revient plus (drapeau `hidden` dans l'historique du quiz, gardé dans la sauvegarde).

### Réécrire sans regarder

Sous la correction : tu retapes ton texte corrigé de mémoire, l'appli compare caractère par caractère (ponctuation ignorée) et marque en rouge ce qui est faux, en vert ce qu'il fallait écrire (`src/rewrite.ts`). La comparaison se fait aussi avec la version plus naturelle (la plus favorable des deux l'emporte) : une faute de frappe corrigée n'est pas comptée.

### Entrées non corrigées

L'Historique marque « pas corrigée » les entrées sans correction, avec un bouton « Corriger maintenant ».

### Budget du mois

Chaque appel ajoute ses jetons (envoyés / reçus, par type d'appel et par mois) à un compteur local ; Réglages → bloc « Budget du mois » montre, toujours visible, l'estimation en dollars du mois en cours sur le plafond (avec sa barre), puis le coût **par fonction** : Correction, Idées et coups de pouce, Discussion sur la correction, Bilan (et « Autres » s'il y a des appels d'un type inconnu), avec le nombre d'appels. La somme des lignes est toujours égale au total (`costByFunction` dans `src/usage.ts`). Tarif Sonnet 5.5 dans `src/usage.ts`, à ajuster si le modèle change. Le compteur n'est pas dans la sauvegarde. Le plafond du mois (2,50 $ par défaut, modifiable dans le même bloc) alimente la barre ; à 80 %, un message doux s'affiche une seule fois par mois (`src/components/CapNotice.tsx`). Rien n'est jamais bloqué.

### Format du jour (S5.4a, S5.4b)

Le bloc « Format du jour » donne un format d'écriture (journal libre, lettre, avis, dialogue, description, opinion). Aucun choix à faire : le format ne dépend que de la date (le même toute la journée, jamais deux jours de suite le même, les six à tour de rôle). Il affiche une consigne, une mise en situation de la banque de textes (une lettre à laquelle répondre, une scène à décrire, une question sur ta vie…), une aide en français, deux amorces (insérées seulement si la page est vide) et le coin « Pour t'aider » (grammaire et mots du jour, voir plus haut). Tout est écrit dans l'appli, rien n'est envoyé à l'API. L'entrée garde son format ; la correction le reçoit comme simple contexte, et l'Historique montre une étiquette. Écrire autre chose reste toujours possible.

### Banque de textes

Les textes du format du jour sont dans `src/prompts/situations.ts` (une banque par mois : 6 textes par format, hors journal libre). Chaque texte a ses trois mots (`words`, avec furigana et sens), qui deviennent les mots du jour : une nouvelle banque doit donc les contenir aussi. Chaque mois : demander une nouvelle banque à Claude, qui l'ajoute à la liste `BANKS` (les anciens textes restent, dans l'ordre) et livre une nouvelle version. Un texte n'est consommé que si une entrée a été écrite avec lui (champ facultatif `situationId` de l'entrée) : sinon il revient la prochaine fois que son format revient, et les textes non utilisés d'un mois passent avant ceux du mois suivant (S7.7, `situationFor`). Une banque finie recommence au premier texte. Les identifiants (`L1`, `D1`…) doivent rester uniques d'une banque à l'autre : la suivante continue la numérotation. Une banque ne sort pas avant son mois (`from` dans `BANKS`) ; celles de janvier 2027 (`L7` à `O12`, S5.7) et de février 2027 (`L13` à `O18`, S5.8) sont déjà en place. Copie lisible dans les documents du projet Claude (`banque-textes/AAAA-MM.md`).

### Point du jour (phrases à trous)

Exercices → « Point du jour » : trois phrases d'exemple dont le passage de grammaire est caché, à écrire au clavier japonais. Les points viennent de la liste intégrée (selon la difficulté), de ton deck Anki et du point visé par le bilan. Le sens du point est donné en français ; « Indice » montre le point ; « Passer » n'enregistre rien. Les erreurs reviennent un autre jour (« À revoir ») dans l'historique des exercices, sans note ni série. Aucun appel à l'API. La réponse est aussi acceptée recopiée avec ce qui entoure le trou, jusqu'à la phrase entière.

### Difficulté (N3 / Mixte / N2)

Réglages → Écriture → Difficulté : un curseur à trois positions, Mixte par défaut. Il influence la grammaire et les mots du jour (`src/prompts/pick.ts`), la longueur et le niveau des phrases japonaises écrites par Claude (`levelLine` dans `src/api.ts`) et les points proposés par le bilan. `difficultyOf` (`src/types.ts`) lit aussi les anciennes sauvegardes qui n'ont que « Niveau visé ».

### S'entraîner sur une faute

Dans une correction, sous une faute dépliée, « S'entraîner » ouvre trois questions : particules (ta faute, puis des verbes à la même particule) ou paire transitif / intransitif (`src/faultPractice.ts`). Pas d'exercice lié, pas de bouton. Les réponses vont dans l'historique des exercices, pas dans les statistiques d'écriture.

### Essai : sauvegarde automatique (S16.1)

Réglages → Sauvegarde → « Essai : sauvegarde automatique » : liste ce que le téléphone permet (fichier, dossier, tâche de fond, stockage protégé) et teste en deux étapes si l'autorisation d'écrire dans un fichier est gardée après la fermeture de l'appli (`src/autoBackupSpike.ts`). Il n'écrit qu'un petit fichier d'essai. Il montre aussi si le stockage est protégé du nettoyage automatique : l'appli le demande toute seule à chaque ouverture (`src/storage.ts`, S16.4) ; Chrome l'accorde surtout à une appli installée et ouverte souvent.

### Copier pour Claude (bilan sans API)

Dans Stats → Bilans, « Copier pour Claude » met dans le presse-papiers tes entrées avec leurs corrections et les consignes du bilan,
à coller dans une conversation avec Claude : un bilan sans appel à l'API.
- Par défaut, la copie va **du lendemain du dernier jour déjà copié jusqu'à aujourd'hui** (la première fois : les 7 derniers jours).
  Le dernier jour copié est gardé sur le téléphone (réglage `reviewExport`, hors sauvegarde). Il n'avance que quand tu copies, jamais en arrière,
  et « Faire le bilan » (qui utilise l'API) ne le déplace pas.
- « Choisir les dates » : deux dates au choix, avec le nombre d'entrées et la taille du texte ; un avertissement s'affiche si le texte est très long.
- S'il n'y a rien de nouveau, le bouton est grisé et le dit.
- La clé API n'est jamais dans le texte copié.

### La séance du jour (S18.23, S18.24)

L'écran Exercices s'ouvre sur un parcours que l'appli compose seule, sans réglage : une étape par exercice, dans cet ordre : **Conjugaison, Adjectifs, Particules, Transitif / intransitif, ている / てある, Qui fait pour qui ?, Tes erreurs, Point du jour**. Chaque étape a **3 questions** d'habitude, jusqu'à **5** quand il y a des choses à revoir (fautes de ton journal, cartes dues, questions ou points ratés) ; moins s'il n'y en a pas assez, et une étape sans question n'apparaît pas (pas de deck → pas de conjugaison ; sous 3 erreurs corrigées → pas de « Tes erreurs »). Le parcours du jour est montré dès l'arrivée, avec le nombre de questions de chaque étape et « environ N minutes » (une demi-minute par question, estimation) ; il est gardé au premier « Commencer ».

- **Plein écran** : pendant les questions, la barre d'onglets s'efface ; ✕ en haut quitte, « N sur T » et une barre montrent où tu en es sur toute la séance.
- **Conjugaison** : le mot, la forme demandée, « Un indice » (lecture, sens, nom de la forme), réponse écrite en japonais.
- **Adjectifs (S18.25)** : un adjectif et la forme demandée (négatif, passé, passé négatif, て, adverbe), « Un indice » (lecture, sens, い- ou な-adjectif). 113 adjectifs courants (71 en い, 42 en な), sans rapport avec ton deck, donc disponibles même sans import. Réponse en kanji ou en kana ; じゃない est accepté pour ではない ; いい se conjugue en よくない, よかった… (良くない accepté). Les questions ratées reviennent d'abord (les plus anciennes en premier), une question réussie aujourd'hui ne revient pas, jamais deux fois le même adjectif dans une étape. Calcul et correction sur le téléphone (`src/conj/adjectives.ts`) ; l'historique des réponses est celui des autres exercices.
- **Adjectifs tirés de ton journal** (S9.7, `src/conj/adjFaults.ts`) : une faute de type « conjugaison » dont le passage corrigé contient une forme travaillée d'un adjectif de la liste met la question en tête de l'étape « Adjectifs », jusqu'à ce que tu y répondes ; ce que tu avais écrit est rappelé après la réponse. Rien n'est enregistré en plus : tout se déduit des entrées et de la date de ta dernière réponse. Le repérage est volontairement prudent : un adjectif à kanji écrit en kana n'est reconnu que si sa lecture fait au moins 4 kana, deux adjectifs possibles (やさしい) = rien, les mots composés (気楽, 心地よい) et よく (« souvent ») sont ignorés.
- **Qui fait pour qui ? (S8.5)** : てあげる / てくれる / てもらう. 34 questions écrites à l'avance (`src/yarimorai.ts`) : la même scène des deux côtés (particule et fin du verbe, avec くれる puis もらう), choisir あげた / くれた / もらった, et demander poliment ou corriger une phrase (tu vois la réponse, puis tu dis si tu l'avais). Une erreur montre qui fait l'action et qui en profite. Une question ratée revient dès le lendemain, une question réussie s'espace. La fin du verbe est aussi acceptée recopiée avec ce qui la précède (手伝ってくれた), jusqu'à la phrase entière (S8.7).
- **Une mauvaise réponse** montre la bonne réponse et la règle, puis te laisse la retaper pour la retenir (« Passer » est toujours possible). Après les autres questions à choix, la bonne réponse et l'explication, comme avant. Point du jour : comme avant, avec « Un indice » ; une bonne réponse avec l'indice compte « à revoir ».
- **Arrêt libre, reprise** : chaque réponse est gardée tout de suite (historique des exercices, cartes de conjugaison, séance du jour). Quitter n'efface rien ; « Continuer » reprend à l'étape et à la question où tu en étais, même après avoir fermé l'appli. Une séance d'un autre jour est ignorée.
- **Fin** (S7.8) : un écran « お疲れさま » (tampon 二分 qui claque, vibration courte, trois réussites au plus avec d'abord ce qui avait été raté, autocollant du jour, planche du mois), puis « Fermer » ramène à la page, avec le tampon et « Encore une séance » (nouveau parcours, pas de second autocollant). Aucun score, aucune série qui casse.
- **Suivi** (S7.9) : les sept derniers jours en haut d'Exercices (autocollant, tasse de repos, rond vide aujourd'hui) et « N séances ce mois-ci ». Un jour compte quand la séance est terminée ; aucun rattrapage. Code : `src/seanceReward.ts`, `src/seanceWin.ts`, `src/components/SeanceEnd.tsx`, `SeanceDays.tsx`, `Sticker.tsx`.
- **Autocollant d'entrée** (S7.10) : toucher « Corriger » sur l'écran Écrire donne un autocollant pour le jour de l'entrée (même sans réseau), une seule fois, et jamais pour une entrée déjà corrigée. La planche du mois réunit ceux des entrées et des séances. Le bouton « Corriger maintenant » de l'Historique n'en donne pas. Code : `src/components/EntryReward.tsx`, `StickerBoard.tsx`, `addEntryDay` dans `src/seanceReward.ts`. Depuis S7.11, 24 dessins par mois (`src/seanceReward.ts`, dessins dans `Sticker.tsx`) : les 24 premiers du mois sont tous différents. Janvier (S7.12) et février (S7.14) ont les leurs ; un mois sans dessins à lui (mars à novembre) garde les derniers parus. Ajouter un dessin = une entrée dans ces deux fichiers.
- **S18.26** : l'ancienne page (blocs un par un, « J'ai 2 minutes », « Autres exercices ») a disparu ; il ne reste que la séance. Retirés avec elle : l'exercice « Quel groupe ? », la liste « Tirées de tes entrées » (les fautes de ton journal passent toujours en tête des questions de conjugaison, avec « tirée de… ») et le choix de série à la main. Rien n'est perdu côté données : les historiques, les cartes de conjugaison et les sauvegardes restent identiques ; l'ancien repère `twoMinutes` n'est plus écrit ni lu.
- Données : la séance en cours est gardée dans les réglages locaux, **hors sauvegarde** ; les jours terminés et leurs autocollants sont dans la sauvegarde (champ facultatif `seanceDays`). Aucun appel à l'API (coût : 0 €). Code : `src/seance.ts` (parcours, tailles, reprise), `src/seanceBuild.ts` (questions de chaque étape), `src/components/Seance.tsx`, `src/components/ConjProgress.tsx`.

### Défi de traduction

Une phrase en français à traduire en japonais pour commencer l'entrée (champ `challenge` de l'idée), demandée à Claude par `src/link.ts` dans une seule requête avec :
- **le pont** (`bridge`) : une courte phrase (70 caractères au plus, deux lignes au plus à l'écran) qui montre comment placer le point de grammaire et un mot dans le thème ; affiché au-dessus du défi, dans la carte ouverte. Absent quand le coin « Pour t'aider » est masqué ;
- **`fits`** : faux quand le lien serait forcé ; le défi s'affiche alors sans pont (l'appli ne change plus de sujet toute seule : le défi est maintenant demandé à la main, au coup par coup).

### Modèle léger

Le défi est demandé à un modèle plus léger (Réglages → « Modèle léger », `claude-haiku-5-5` par défaut, environ 20 fois moins cher) ; s'il échoue, le modèle principal prend le relais. La correction et le bilan restent sur le modèle principal. Le compteur de coût applique le tarif de chaque modèle (`src/usage.ts`).

### Bilan du mois

Dans Stats, sans appel à l'API. Depuis S12.4, le haut du bloc est un graphique de 5 groupes de 2 barres verticales : « ce mois-ci » (vert) et « avant » (gris), valeur au-dessus de chaque barre. Les groupes : jours (écrits), grammaire (points réussis pour la première fois), mots du jour (% de mots employés), fautes (% : pour 100 caractères), caractères par entrée. Chaque groupe a sa propre échelle (la plus grande barre du groupe fait toute la hauteur) ; un tap sur un groupe affiche son nom complet. Jamais de rouge ni de flèche. Sans mois d'avant, pas de barre grise ; sans mot du jour ou sans entrée corrigée, le groupe correspondant n'apparaît pas. Du 1er au 7 du mois, le bloc s'ouvre sur le mois qui vient de finir (s'il a des entrées). Dessous, inchangés : fautes par type, « réussis pour la première fois », « à revoir puis réussis » et « encore à revoir ». Les flèches permettent de remonter mois par mois (`src/stats.ts` `monthBars` et `startMonth`, `src/components/MonthBars.tsx`).

### Relire au hasard ou par date (S13.1)

En haut de l'Historique : « Au hasard » montre une ancienne entrée (jamais celle d'aujourd'hui) juste sous les boutons, avec « Une autre » ; « Une date » ouvre le calendrier du téléphone. S'il n'y a pas d'entrée ce jour-là, l'appli propose la plus proche, sans message d'échec. La relecture ne modifie rien (`src/pages/HistoryPage.tsx`).

### Première et dernière (S13.2)

Sous ces deux boutons, dès deux entrées avec du texte : « Première et dernière » montre la plus ancienne et la plus récente (aujourd'hui compris) l'une sous l'autre, avec « Voir la correction » sur celles qui sont corrigées. Aucune note ni comparaison chiffrée, rien n'est modifié (`src/components/FirstAndLast.tsx`).

### Souvenir du jour

Dans l'Historique (et plus sous l'idée du jour), sous « En chiffres » : un bloc « Il y a un mois, tu écrivais… » (l'entrée la plus proche d'il y a 30 jours, d'au moins une semaine) qui se déplie pour relire le texte d'alors et le nombre de fautes relevées ; il n'apparaît que s'il y a une telle entrée (`src/memory.ts`, `src/components/MemoryCard.tsx`).

### Conjugaison (活用)

Entraînement à la conjugaison, sans appel à l'API : tout se calcule sur le téléphone (`src/conj/`).

- **Verbes** : repérés dans le deck Anki (mots dont la fin est un kana en う, et noms suivis de « (する) »). Le deck n'indique pas la nature des mots, donc les locutions et mots-outils sont écartés par une liste ; le groupe (五段 / 一段 / irrégulier) se déduit de la lecture, avec une liste d'exceptions pour les verbes en る qui sont du groupe 1 (帰る, 知る, 切る, 入る…). Verbes sans forme ordinaire (ある, いる, くださる…) écartés.
- **Formes** : ない, なかった, ないで, た, て, ば, たら, たい, potentiel, passif, causatif, causatif passif, volitif, impératif, interdiction (pas la forme du dictionnaire ni la forme ます). Débloquées par paliers : ない・た・て, puis なかった・ないで・ば・たい, puis potentiel・passif・causatif, puis le reste. On passe au palier suivant à 75 % de bonnes réponses sur 20 ; « Tout débloquer maintenant » ouvre tout.
- **Prochaines formes** (S9.5) : le bloc nomme le palier suivant et montre une barre. « Au plus tôt dans N bonnes réponses » est le nombre de réponses justes à la suite qui le débloqueraient avec la règle ci-dessus ; une erreur peut repousser ce nombre, sans message d'échec. La barre disparaît quand tout est débloqué.
- **Tirées de tes entrées** (S9.2, `src/conj/faults.ts`) : une faute de type « conjugaison » dont le passage corrigé contient une forme travaillée d'un verbe du deck (ou d'un verbe de base, voir ci-dessous) met la carte en tête des séries (« Mets-le à la forme… », conjugaison éclair, « J'ai 2 minutes »), même forme encore verrouillée, jusqu'à ce que tu y répondes. La carte rappelle ensuite ce que tu avais écrit. Rien n'est enregistré en plus : tout se déduit des entrées et de la date de ta dernière réponse sur la carte. Le repérage est volontairement prudent : il ignore les ます, les adjectifs, ている / てある, les verbes composés, les verbes écrits en kana au milieu d'un mot, et tout ce qui est incertain. Une carte d'une forme verrouillée ne revient en révision qu'une fois la forme débloquée ; sa réponse compte dans les 20 dernières.
- **Verbes de base** (S9.6, `src/conj/basicVerbs.ts`) : 195 verbes courants (niveau N5 / N4) servent à reconnaître tes fautes quand le verbe n'est pas dans ton deck. Ils ne sortent jamais au hasard : seule une faute crée leur carte, qui suit ensuite la révision normale. Le verbe du deck l'emporte. Un verbe de base qui s'écrit en kanji n'est reconnu que s'il est en kanji dans la correction ; なる est reconnu après un adjectif en く ; わけにはいかない, てはならない et les cas à deux verbes possibles sont ignorés. Ils ne comptent pas dans « N verbes de ton deck », et il faut toujours un deck importé.
- **ら抜き** (S9.4) : au potentiel des verbes du groupe 2 et de 来る, la réponse sans ら est comptée juste avec la mention « familier ». Dans la correction du journal, Claude a pour consigne de la classer en « registre ».
- **Exercices** : « Mets-le à la forme… » (réponse écrite, en kana ou en kanji) et « Quel groupe ? » (trois choix). Après chaque réponse : la bonne forme, la règle en français, et « Retirer ce verbe » si le deck se trompe de groupe ou de lecture. Une mauvaise réponse revient une fois à la fin de la série.
- **Révision espacée** : boîtes de 0 à 5 (révision aujourd'hui, 1, 3, 7, 14, 30 jours) ; une erreur renvoie à la boîte 0. Une série = 10 cartes (tirées de tes entrées, puis dues, puis nouvelles, avec plus de verbes aux finales trompeuses).
- **Conjugaison éclair** : après une correction, 3 cartes (tirées de tes entrées puis dues d'abord) sous la révision éclair.
- **Stats** : cartes vues / acquises / à revoir, verbes qui résistent, verbes retirés.
- Données : ligne `conj` de la base (cartes, palier, verbes retirés), incluse dans la sauvegarde et fusionnée à l'import : carte la plus récente gagnante, palier le plus haut ; les dernières réponses (qui débloquent le palier suivant) viennent du palier le plus haut, ou, au même palier, du côté qui a répondu le plus récemment (S16.6, `mergeConj` dans `src/conj/srs.ts`).
- Non géré pour l'instant : les adjectifs, les phrases à trous.

### Transitif / intransitif (自動詞・他動詞)

Dans Exercices, 78 paires de verbes (開く / 開ける, 止まる / 止める…) rédigées à la main (`src/transitivity.ts`), sans appel à l'API.

- **Écrire le verbe** : une phrase japonaise avec un blanc (`ドアが＿＿＿。`) et sa traduction ; tu tapes le verbe, en kanji ou en kana. « Indice » montre les deux verbes de la paire (la réponse juste compte alors comme à revoir). Après la réponse : la bonne forme et la règle (が + verbe qui se produit seul, を + verbe où quelqu'un agit).
- **Choisir le verbe** : mêmes phrases, deux verbes au choix, et « transitif ou intransitif ? » pour un verbe seul.
- **ている / てある** (S8.2) : 10 questions à 4 choix. La situation est annoncée : action en train de se faire (を + transitif + ている), état qu'on constate (が + intransitif + ている) ou état préparé exprès (が + transitif + てある). Seules les phrases naturelles sont proposées, choisies à la main paire par paire (`src/teiru.ts`) : 69 paires sur 78 (écartées : 見つかる, 増える, 伝わる, 助かる, 逃げる, 生まれる, 見える, 聞こえる, 受かる). Jusqu'à 4 questions ratées reviennent en premier.
- **Lien avec tes fautes** : les corrections passées sont lues pour repérer les verbes de ces paires (formes ない, た, て, ば, ます, たい, volitif). Si tu as employé l'autre verbe de la paire, ou si une particule a été corrigée dans une phrase avec un de ces verbes, la paire revient plus souvent (×4 ou ×2) et la liste des confusions s'affiche dans la section. En mode écrit, jusqu'à 3 de tes propres phrases corrigées reviennent en priorité : ta phrase avec un blanc, tu réécris le passage corrigé.
- Les paires dont un verbe est dans ton deck reviennent un peu plus souvent ; les ratés en premier ; « Retirer cette question » écarte une question. Résultats dans l'historique du quiz (clés `t|…`, `tw|…` et `ta|…`, donc dans la sauvegarde). Un dépliant « Voir toutes les paires » sert d'aide-mémoire.

### Photos et autocollants

Sous le bouton Corriger : « Photos et autocollants » ajoute des photos (réduites à 1000 px, JPEG) collées en polaroïd, et des autocollants dessinés en SVG (`src/components/stickers.tsx`, à compléter). Ils apparaissent aussi dans l'Historique et dans la sauvegarde.

### Cartes Anki

Réglages → Cartes Anki → Importer un export. L'appli lit les exports « Notes en texte brut »
(`.txt`) : ton deck de grammaire (type de note « GRAM N3 »), JLPT Tango et le deck JLPT N3
(`src/anki.ts`). Les notes sont stockées sur le téléphone (IndexedDB) ; chaque deck peut être
décoché. Avec un deck de grammaire importé, la moitié des points proposés (en niveau N3) en
viennent, le reste vient de la liste intégrée (N3 et N4). Deux mots sur trois viennent de tes
decks. Réimporter un fichier remplace les notes des decks qu'il contient.

## Sécurité (S16.5)

La version construite porte une règle de sécurité du navigateur (balise `Content-Security-Policy` ajoutée par `vite.config.ts`, absente en développement) :

- la page n'exécute que les fichiers de scripts servis par sa propre adresse, et le petit script de thème d'`index.html` (autorisé par son empreinte, calculée à chaque construction) ;
- elle ne se connecte qu'à sa propre adresse et à `api.anthropic.com` ;
- images : l'appli, les photos du journal (`data:`, `blob:`) ; polices : l'appli et les morceaux intégrés (`data:`).

Ajouter un autre site (police, image, service) demande de modifier cette règle, sinon le navigateur le refuse sans message à l'écran.

Limites : « sa propre adresse » veut dire tout `korakaas.github.io`, partagé avec les autres sites du même compte, qui peuvent aussi lire le stockage de 日記. La règle n'empêche pas une redirection de la page, ni son affichage dans le cadre d'un autre site (GitHub Pages ne permet pas d'envoyer les en-têtes nécessaires).

## Lancer en local

```bash
npm install
npm run dev        # http://localhost:5173 (accessible sur le réseau local)
```

Pour tester sur ton téléphone Android pendant le développement, branche-le sur le
même Wi-Fi et ouvre l'adresse « Network » affichée par Vite. L'installation comme
appli (service worker) demande HTTPS : elle ne marchera qu'une fois l'appli hébergée
(étape 4), ou via `chrome://inspect` avec redirection de port vers `localhost`.

## Construire

```bash
npm run build      # génère dist/
npm run preview    # sert dist/ pour vérifier la version de production
```

## Où sont les données ?

Dans IndexedDB, sur l'appareil (base `nikki`) : une entrée par jour, plus les réglages
(dont la clé API). Rien n'est envoyé ailleurs, hormis le texte envoyé à l'API pour la correction. Réglages → Sauvegarder… ouvre le
menu de partage d'Android (Drive, e-mail…), Télécharger écrit le fichier JSON, Importer le restaure
(entrées, photos, bilans, quiz, cartes Anki ; les réglages seulement sur un appareil neuf, sans clé API). La clé API n'est jamais
dans la sauvegarde. Un bandeau le rappelle sur l'écran Écrire quand la dernière sauvegarde a plus de 7 jours (`src/backup.ts`).

## Structure

```
src/
  db.ts              IndexedDB : entrées et réglages
  api.ts             appel à l'API Claude, consigne de correction, schéma de la réponse
  corrector.ts       lance une correction, file d'attente hors-ligne
  furigana.tsx       balisage {kanji|lecture|niveau} et affichage filtré
  stats.ts           séries de jours, grammaire déjà bien employée
  review.ts          bilan de la semaine (appel à Claude)
  aiTool.ts          appel d'un outil Claude : modèle léger d'abord, puis principal
  say.ts, unblock.ts « Comment dit-on… ? » et « Je bloque » (feuille Aide)
  ask.ts, thread.ts  questions sur une correction : requête, enregistrement du fil
  quiz.ts            mini-quiz d'erreurs (tirage et découpage de la phrase)
  transitivity.ts    paires 自動詞 / 他動詞 et exercices
  conj/              moteur de conjugaison, verbes du deck, révision espacée
  backup.ts          sauvegarde, import, rappel hebdomadaire
  image.ts           réduction des photos
  anki.ts            lecture des exports Anki (.txt) et fusion
  prompts/           contenu et tirage des idées du jour, amorces de phrase
  components/        vue de la correction, note d'idée
  types.ts           types, réglages par défaut (seuil furigana, niveau)
  pages/             Écrire, Historique, Stats, Réglages
public/              icônes PWA
vite.config.ts       manifest PWA + service worker
```
