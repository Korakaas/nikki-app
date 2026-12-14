/*
  Banque de mises en situation du format du jour (S5.4a) : tout est écrit ici, rien n'est envoyé à l'API.
  Une nouvelle banque est ajoutée chaque mois (voir README, « Banque de textes »). Les textes de chaque
  format se suivent dans l'ordre ; quand ils sont tous passés, on recommence au premier : rien ne bloque.

  Le journal libre n'a pas de texte : le thème du jour suffit.
  Les textes ont le balisage de furigana {漢字|かんじ} (voir furigana.tsx) ; « \n » = retour à la ligne.
*/

import type { Entry } from '../types'
import { FORMAT_IDS, dayNumber, formatOfDay, type FormatId } from '../formats'
import { parseMarkup, plainText } from '../furigana'

export interface Situation {
  /** Identifiant stable, ex. « L1 ». */
  id: string
  /** Le texte japonais balisé (une lettre, une scène, une question). */
  ja: string
  /** Aide en français (cachée derrière un appui). */
  aide: string
  /** Consigne propre à ce texte, en plus de celle du format. */
  todo?: string
  /** Mots utiles pour ce texte (balisage de furigana) : ils deviennent les mots du jour de ce format (S5.6b). */
  words?: { ja: string; fr: string }[]
}

const w = (ja: string, fr: string) => ({ ja, fr })

/** Banque de décembre 2026. */
const BANK_2026_12: Partial<Record<FormatId, Situation[]>> = {
  lettre: [
    {
      id: 'L1',
      ja: '〇〇さんへ\nお{元気|げんき}ですか。{先週|せんしゅう}から{新|あたら}しい{仕事|しごと}を{始|はじ}めました。まだ{慣|な}れなくて、{毎日|まいにち}とても{疲|つか}れています。〇〇さんは{最近|さいきん}どうですか。{今度|こんど}、{一緒|いっしょ}に{晩|ばん}ご{飯|はん}を{食|た}べませんか。\n{山本|やまもと}より',
      aide: 'Une amie a commencé un nouveau travail et elle est fatiguée. Elle propose un dîner.',
      words: [w('{励|はげ}ます', 'encourager'), w('{都合|つごう}', 'disponibilité, convenance'), w('{無理|むり}', 'excessif, forcé')],
      todo: 'Prends de ses nouvelles, raconte ta semaine, propose un jour pour le dîner.',
    },
    {
      id: 'L2',
      ja: '〇〇さんへ\nこんにちは。{来月|らいげつ}、{京都|きょうと}に{旅行|りょこう}に{行|い}くことにしました。{二日間|ふつかかん}しかないので、どこに{行|い}くか{迷|まよ}っています。おすすめの{場所|ばしょ}やお{店|みせ}があったら、{教|おし}えてください。\n{鈴木|すずき}より',
      aide: 'Un ami part deux jours à Kyoto et demande des conseils.',
      words: [w('{観光|かんこう}', 'tourisme'), w('{名物|めいぶつ}', 'spécialité locale'), w('{混|こ}む', 'être bondé')],
      todo: 'Donne deux ou trois idées de lieux ou de plats, et dis pourquoi.',
    },
    {
      id: 'L3',
      ja: '〇〇さんへ\nお{久|ひさ}しぶりです。{先月|せんげつ}、{引|ひ}っ{越|こ}しをしました。{駅|えき}から{近|ちか}くて{便利|べんり}ですが、{部屋|へや}が{少|すこ}し{狭|せま}いです。{落|お}ち{着|つ}いたら、{遊|あそ}びに{来|き}てください。\n{佐藤|さとう}より',
      aide: "Une amie a déménagé (près de la gare, mais petit) et t'invite chez elle.",
      words: [w('{新居|しんきょ}', 'nouveau logement'), w('{近所|きんじょ}', 'voisinage, quartier'), w('{訪|たず}ねる', 'rendre visite')],
      todo: 'Félicite-la, pose-lui une question sur son nouveau quartier, dis quand tu pourrais venir.',
    },
    {
      id: 'L4',
      ja: '〇〇さんへ\n{先週|せんしゅう}は、{誕生日|たんじょうび}のプレゼントをありがとうございました。さっそく{使|つか}っています。お{礼|れい}に、{今度|こんど}ランチをごちそうさせてください。{来週|らいしゅう}のどこかで、{時間|じかん}はありますか。\n{高橋|たかはし}より',
      aide: "Un ami te remercie pour un cadeau d'anniversaire et propose un déjeuner.",
      words: [w('{気|き}に{入|い}る', 'plaire'), w('{嬉|うれ}しい', 'content(e)'), w('{空|あ}いている', 'libre')],
      todo: 'Dis que tu es contente et réponds à sa question sur tes disponibilités.',
    },
    {
      id: 'L5',
      ja: '〇〇さんへ\n{日本語|にほんご}の{勉強|べんきょう}はどうですか。{私|わたし}は{英語|えいご}を{勉強|べんきょう}していますが、なかなか{上手|じょうず}になりません。{何|なに}かいい{勉強|べんきょう}の{方法|ほうほう}があれば、{教|おし}えてください。\n{伊藤|いとう}より',
      aide: 'Un ami japonais apprend l\'anglais et te demande comment tu étudies.',
      words: [w('{単語|たんご}', 'mot de vocabulaire'), w('{練習|れんしゅう}', 'entraînement'), w('{続|つづ}ける', 'continuer')],
      todo: 'Explique comment tu étudies le japonais et donne-lui un conseil.',
    },
    {
      id: 'L6',
      ja: '〇〇さんへ\nこんにちは。{先週|せんしゅう}から{風邪|かぜ}をひいて、{会社|かいしゃ}を{休|やす}んでいます。{熱|ねつ}は{下|さ}がりましたが、まだ{咳|せき}が{出|で}ます。{早|はや}く{元気|げんき}になって、また{一緒|いっしょ}に{遊|あそ}びたいです。{最近|さいきん}、{何|なに}か{変|か}わったことはありましたか。\n{中村|なかむら}より',
      aide: 'Une amie est enrhumée et se repose chez elle. Elle demande de tes nouvelles.',
      words: [w('お{大事|だいじ}に', 'prends soin de toi'), w('{無理|むり}をする', 'se forcer'), w('{治|なお}る', 'guérir')],
      todo: 'Souhaite-lui un bon rétablissement et raconte une nouveauté de ta semaine.',
    },
  ],
  avis: [
    {
      id: 'A1',
      ja: '{最近|さいきん}{見|み}た{映画|えいが}やドラマの{中|なか}で、{一番|いちばん}{心|こころ}に{残|のこ}った{作品|さくひん}は{何|なん}ですか。',
      aide: "Parmi les films ou séries vus récemment, lequel t'a le plus marquée ?",
      words: [w('{感動|かんどう}', 'émotion'), w('{内容|ないよう}', 'contenu'), w('{印象|いんしょう}', 'impression')],
    },
    {
      id: 'A2',
      ja: '{最近|さいきん}{行|い}ったレストランやカフェについて、{教|おし}えてください。おすすめですか。',
      aide: "Parle d'un restaurant ou d'un café où tu es allée récemment. Tu le recommandes ?",
      words: [w('{雰囲気|ふんいき}', 'ambiance'), w('{値段|ねだん}', 'prix'), w('{味|あじ}', 'goût')],
    },
    {
      id: 'A3',
      ja: '{今|いま}までに{読|よ}んだ{本|ほん}の{中|なか}で、{人|ひと}に{勧|すす}めたい{本|ほん}はありますか。',
      aide: 'Parmi les livres que tu as lus, y en a-t-il un que tu voudrais conseiller ?',
      words: [w('{作者|さくしゃ}', 'auteur(e)'), w('{物語|ものがたり}', 'histoire, récit'), w('{読|よ}みやすい', 'facile à lire')],
    },
    {
      id: 'A4',
      ja: '{今|いま}までに{旅行|りょこう}した{町|まち}の{中|なか}で、{一番|いちばん}{好|す}きだった{町|まち}はどこですか。',
      aide: 'Parmi les villes que tu as visitées, laquelle as-tu préférée ?',
      words: [w('{歴史|れきし}', 'histoire'), w('{町並|まちな}み', 'paysage urbain'), w('{静|しず}か', 'calme')],
    },
    {
      id: 'A5',
      ja: '{子|こ}どもにおすすめの{本|ほん}や{映画|えいが}、{遊|あそ}びを{一|ひと}つ{教|おし}えてください。',
      aide: 'Conseille à un enfant un livre, un film ou un jeu.',
      words: [w('{絵|え}', 'image, dessin'), w('{安全|あんぜん}', 'sûr'), w('{夢中|むちゅう}になる', 'se passionner')],
    },
    {
      id: 'A6',
      ja: '{最近|さいきん}{使|つか}ってよかったもの（アプリ、{道具|どうぐ}、{食|た}べ{物|もの}など）は{何|なん}ですか。',
      aide: "Qu'est-ce que tu as utilisé ou goûté récemment et apprécié (appli, objet, nourriture…) ?",
      words: [w('{使|つか}いやすい', 'pratique à utiliser'), w('{役|やく}に{立|た}つ', 'être utile'), w('{手軽|てがる}', 'simple, facile')],
    },
  ],
  dialogue: [
    {
      id: 'D1',
      ja: '{場面|ばめん}：カフェ。{久|ひさ}しぶりに{会|あ}った{友達|ともだち}{同士|どうし}です。\nA「{久|ひさ}しぶり！{最近|さいきん}、{何|なに}か{新|あたら}しいことを{始|はじ}めた？」\nB「…」',
      aide: 'Deux amis se retrouvent au café. A demande si B a commencé quelque chose de nouveau.',
      words: [w('{趣味|しゅみ}', 'loisir, hobby'), w('{習|なら}う', 'apprendre'), w('{通|かよ}う', 'fréquenter, aller régulièrement')],
    },
    {
      id: 'D2',
      ja: '{場面|ばめん}：{駅|えき}。{旅行者|りょこうしゃ}が{駅員|えきいん}に{道|みち}を{聞|き}いています。\n{旅行者|りょこうしゃ}「すみません、{博物館|はくぶつかん}はどこですか。」\n{駅員|えきいん}「…」',
      aide: "Un touriste demande à un employé de gare où est le musée.",
      words: [w('まっすぐ', 'tout droit'), w('{曲|ま}がる', 'tourner'), w('{出口|でぐち}', 'sortie')],
    },
    {
      id: 'D3',
      ja: '{場面|ばめん}：レストラン。\n{店員|てんいん}「いらっしゃいませ。ご{注文|ちゅうもん}はお{決|き}まりですか。」\n{客|きゃく}「…」',
      aide: 'Le serveur demande si le client a choisi. Tu es le client.',
      words: [w('おすすめ', 'recommandé'), w('{同|おな}じ', 'pareil, le même'), w('セット', 'menu complet')],
    },
    {
      id: 'D4',
      ja: '{場面|ばめん}：{電話|でんわ}。{友達|ともだち}が{約束|やくそく}を{変|か}えたがっています。\nA「ごめん、{明日|あした}の{約束|やくそく}なんだけど、{行|い}けなくなっちゃった。」\nB「…」',
      aide: "Un ami annule le rendez-vous de demain. Tu es B (ton décontracté entre amis).",
      words: [w('{残念|ざんねん}', 'dommage'), w('{大丈夫|だいじょうぶ}', 'ça va, pas de souci'), w('{今度|こんど}', 'la prochaine fois')],
    },
    {
      id: 'D5',
      ja: '{場面|ばめん}：{会社|かいしゃ}。{同僚|どうりょう}が{頼|たの}みごとをしています。\n{同僚|どうりょう}「すみません、{今日|きょう}、{少|すこ}し{残業|ざんぎょう}できますか。」\nあなた「…」',
      aide: "Un collègue demande si tu peux faire des heures en plus aujourd'hui. Tu peux accepter, refuser ou proposer autre chose.",
      words: [w('{予定|よてい}', 'programme prévu'), w('{急|いそ}ぎ', 'urgent'), w('{手伝|てつだ}う', 'aider')],
    },
    {
      id: 'D6',
      ja: '{場面|ばめん}：{道|みち}。{誰|だれ}かが{落|お}とし{物|もの}をしました。\nあなた「あの、これ、{落|お}としましたよ。」\n{男|おとこ}の{人|ひと}「…」',
      aide: 'Tu rends un objet tombé à un inconnu.',
      words: [w('{拾|ひろ}う', 'ramasser'), w('{財布|さいふ}', 'portefeuille'), w('{助|たす}かる', 'être sauvé(e), merci')],
    },
  ],
  description: [
    {
      id: 'E1',
      ja: '{最近|さいきん}{見|み}た{映画|えいが}、ドラマ、または{読|よ}んだ{本|ほん}の{好|す}きな{場面|ばめん}を{説明|せつめい}してください。',
      aide: 'Décris une scène que tu as aimée dans un film, une série ou un livre récent.',
      words: [w('{場面|ばめん}', 'scène'), w('{登場人物|とうじょうじんぶつ}', 'personnage'), w('{主人公|しゅじんこう}', 'héros'), w('{雰囲気|ふんいき}', 'ambiance')],
    },
    {
      id: 'E2',
      ja: 'スマホのギャラリーにある、{一番|いちばん}{新|あたら}しい{写真|しゃしん}を{説明|せつめい}してください。',
      aide: 'Décris la photo la plus récente de ta galerie.',
      words: [w('{写|うつ}っている', 'apparaître sur la photo'), w('{背景|はいけい}', 'arrière-plan'), w('{真|ま}ん{中|なか}', 'milieu'), w('{色|いろ}', 'couleur')],
    },
    {
      id: 'E3',
      ja: '{今|いま}、{窓|まど}から{何|なに}が{見|み}えますか。',
      aide: 'Décris ce que tu vois par ta fenêtre en ce moment.',
      words: [w('{景色|けしき}', 'paysage'), w('{空|そら}', 'ciel'), w('{建物|たてもの}', 'bâtiment'), w('{天気|てんき}', 'météo')],
    },
    {
      id: 'E4',
      ja: 'あなたの{机|つくえ}（または、いつも{作業|さぎょう}する{場所|ばしょ}）の{様子|ようす}を{説明|せつめい}してください。',
      aide: "Décris ton bureau ou l'endroit où tu travailles d'habitude.",
      words: [w('{置|お}いてある', 'être posé'), w('{散|ち}らかっている', 'en désordre'), w('パソコン', 'ordinateur'), w('{隣|となり}', 'à côté')],
    },
    {
      id: 'E5',
      ja: '{今日|きょう}、{歩|ある}いた{道|みち}や{行|い}った{場所|ばしょ}の{様子|ようす}を{説明|せつめい}してください。',
      aide: "Décris un endroit où tu es passée aujourd'hui (rue, magasin, trajet).",
      words: [w('{通|とお}る', 'passer par'), w('{人通|ひとどお}り', 'passage'), w('{匂|にお}い', 'odeur'), w('{音|おと}', 'bruit')],
    },
    {
      id: 'E6',
      ja: '{好|す}きな{人|ひと}や{動物|どうぶつ}（{家族|かぞく}、{友達|ともだち}、ペットなど）について、{見|み}た{目|め}や{様子|ようす}を{説明|せつめい}してください。',
      aide: "Décris une personne ou un animal que tu aimes : son apparence, ses habitudes.",
      words: [w('{髪|かみ}', 'cheveux'), w('{性格|せいかく}', 'caractère'), w('よく〜する', 'faire souvent'), w('{似|に}ている', 'ressembler')],
    },
  ],
  opinion: [
    {
      id: 'O1',
      ja: '「{毎日|まいにち}、{日記|にっき}を{書|か}くのは{大切|たいせつ}だ。」',
      aide: 'Écrire un journal chaque jour est important.',
      words: [w('{習慣|しゅうかん}', 'habitude'), w('{振|ふ}り{返|かえ}る', 'revenir sur'), w('{記録|きろく}', 'trace, enregistrement')],
    },
    {
      id: 'O2',
      ja: '「{電車|でんしゃ}の{中|なか}でスマホを{使|つか}うのは、あまりよくない。」',
      aide: "Utiliser son téléphone dans le train n'est pas très bien.",
      words: [w('{迷惑|めいわく}', 'gêne, dérangement'), w('{周|まわ}り', 'entourage'), w('マナー', 'bonnes manières')],
    },
    {
      id: 'O3',
      ja: '「{旅行|りょこう}は、{一人|ひとり}で{行|い}くほうが{楽|たの}しい。」',
      aide: 'Voyager seul est plus agréable.',
      words: [w('{自由|じゆう}', 'liberté'), w('{気楽|きらく}', 'sans souci'), w('{出会|であ}い', 'rencontre')],
    },
    {
      id: 'O4',
      ja: '「{大人|おとな}になっても、{勉強|べんきょう}を{続|つづ}けるべきだ。」',
      aide: 'Même adulte, il faut continuer à étudier.',
      words: [w('{成長|せいちょう}', 'croissance, progrès'), w('{知識|ちしき}', 'connaissance'), w('{可能性|かのうせい}', 'possibilité')],
    },
    {
      id: 'O5',
      ja: '「{家|いえ}で{働|はたら}くほうが、{会社|かいしゃ}で{働|はたら}くより{効率|こうりつ}がいい。」',
      aide: "Travailler chez soi est plus efficace qu'au bureau.",
      words: [w('{集中|しゅうちゅう}', 'concentration'), w('{通勤|つうきん}', 'trajet domicile-travail'), w('{連絡|れんらく}', 'contact')],
    },
    {
      id: 'O6',
      ja: '「ペットを{飼|か}うことは、いい{経験|けいけん}になる。」',
      aide: 'Avoir un animal de compagnie est une bonne expérience.',
      words: [w('{責任|せきにん}', 'responsabilité'), w('{世話|せわ}', 'soin, charge'), w('{命|いのち}', 'vie')],
    },
  ],
}

/** Banque de janvier 2027 (S5.7). */
const BANK_2027_01: Partial<Record<FormatId, Situation[]>> = {
  lettre: [
    {
      id: 'L7',
      ja: '〇〇さんへ\n{明|あ}けましておめでとうございます。{昨年|さくねん}はいろいろとお{世話|せわ}になりました。{今年|ことし}もどうぞよろしくお{願|ねが}いします。〇〇さんは、どんなお{正月|しょうがつ}を{過|す}ごしましたか。\n{山本|やまもと}より',
      aide: 'Une amie t’envoie ses vœux et demande comment tu as passé le Nouvel An.',
      words: [w('{抱負|ほうふ}', 'résolution'), w('{過|す}ごす', 'passer (du temps)'), w('{健康|けんこう}', 'santé')],
      todo: 'Rends-lui ses vœux, raconte ton 1er janvier et souhaite-lui quelque chose.',
    },
    {
      id: 'L8',
      ja: '〇〇さんへ\nこんにちは。{今年|ことし}こそ{運動|うんどう}を{始|はじ}めようと{思|おも}っています。でも、{一人|ひとり}だとすぐやめてしまいそうです。{何|なに}かいい{方法|ほうほう}があったら{教|おし}えてください。よかったら、{一緒|いっしょ}にやりませんか。\n{鈴木|すずき}より',
      aide: 'Un ami veut se mettre au sport cette année mais a peur d’abandonner.',
      words: [w('{習慣|しゅうかん}', 'habitude'), w('{無理|むり}なく', 'sans se forcer'), w('{誘|さそ}う', 'inviter')],
      todo: 'Donne-lui un conseil et dis si tu t’y mets avec lui, et pourquoi.',
    },
    {
      id: 'L9',
      ja: '〇〇さんへ\n{寒|さむ}い{日|ひ}が{続|つづ}いていますが、お{元気|げんき}ですか。{先週|せんしゅう}、{雪|ゆき}が{降|ふ}って、{家|いえ}の{周|まわ}りが{真|ま}っ{白|しろ}になりました。{子供|こども}たちは{大喜|おおよろこ}びでしたが、{私|わたし}は{駅|えき}まで{歩|ある}くのが{大変|たいへん}でした。そちらの{冬|ふゆ}はどうですか。\n{佐藤|さとう}より',
      aide: 'Une amie raconte la neige chez elle et demande comment est ton hiver.',
      words: [w('{積|つ}もる', 's’accumuler (neige)'), w('{滑|すべ}る', 'glisser'), w('{暖房|だんぼう}', 'chauffage')],
      todo: 'Décris le temps chez toi et ce que tu fais quand il fait froid.',
    },
    {
      id: 'L10',
      ja: '〇〇さんへ\nお{正月|しょうがつ}に{実家|じっか}へ{帰|かえ}ったので、お{土産|みやげ}を{買|か}ってきました。{甘|あま}いお{菓子|かし}なのですが、{食|た}べてくれますか。{今度|こんど}{会|あ}ったときに{渡|わた}したいです。いつ{時間|じかん}がありますか。\n{高橋|たかはし}より',
      aide: 'Un ami rentre de chez ses parents avec un souvenir pour toi.',
      words: [w('{実家|じっか}', 'maison des parents'), w('{渡|わた}す', 'remettre'), w('{楽|たの}しみにする', 'avoir hâte')],
      todo: 'Remercie-le, propose un moment pour vous voir, demande comment c’était.',
    },
    {
      id: 'L11',
      ja: '〇〇さんへ\n{実|じつ}は、{四月|しがつ}から{大阪|おおさか}で{働|はたら}くことになりました。{引|ひ}っ{越|こ}しの{準備|じゅんび}をしなければならないのですが、{何|なに}から{始|はじ}めればいいか{分|わ}かりません。{手伝|てつだ}ってもらえるとうれしいです。\n{伊藤|いとう}より',
      aide: 'Un ami va travailler à Osaka en avril et a besoin d’aide pour déménager.',
      words: [w('{転勤|てんきん}', 'mutation'), w('{荷造|にづく}り', 'faire les cartons'), w('{手伝|てつだ}う', 'aider')],
      todo: 'Réagis à la nouvelle, dis comment et quand tu peux l’aider.',
    },
    {
      id: 'L12',
      ja: '〇〇さんへ\nこの{前|まえ}{貸|か}してくれた{本|ほん}、とても{面白|おもしろ}かったです。{特|とく}に{最後|さいご}の{場面|ばめん}に{驚|おどろ}きました。{返|かえ}すのが{遅|おそ}くなって、すみません。{次|つぎ}は{何|なに}を{読|よ}んだらいいと{思|おも}いますか。\n{中村|なかむら}より',
      aide: 'Une amie a aimé le livre que tu lui as prêté et demande quoi lire ensuite.',
      words: [w('{返|かえ}す', 'rendre'), w('{感想|かんそう}', 'impression'), w('{結末|けつまつ}', 'fin d’une histoire')],
      todo: 'Donne ton avis sur ce livre et conseille-lui-en un autre.',
    },
  ],
  avis: [
    {
      id: 'A7',
      ja: '{去年|きょねん}、{買|か}ってよかったものは{何|なん}ですか。',
      aide: 'Quel achat de l’an dernier te rend encore contente ?',
      words: [w('{役|やく}に{立|た}つ', 'être utile'), w('{値段|ねだん}', 'prix'), w('{使|つか}いやすい', 'facile à utiliser')],
    },
    {
      id: 'A8',
      ja: '{冬|ふゆ}に{食|た}べたくなる{料理|りょうり}は{何|なん}ですか。',
      aide: 'Quel plat as-tu envie de manger en hiver ?',
      words: [w('{温|あたた}まる', 'se réchauffer'), w('{具|ぐ}', 'garniture'), w('{作|つく}り{方|かた}', 'façon de préparer')],
    },
    {
      id: 'A9',
      ja: '{最近|さいきん}{行|い}った{展覧会|てんらんかい}やお{祭|まつ}り、イベントについて{教|おし}えてください。',
      aide: 'Parle d’une exposition, d’une fête ou d’un évènement où tu es allée.',
      words: [w('{展示|てんじ}', 'objets exposés'), w('{混雑|こんざつ}', 'affluence'), w('{印象|いんしょう}', 'impression')],
    },
    {
      id: 'A10',
      ja: 'あなたの{町|まち}で、{冬|ふゆ}に{行|い}くのがおすすめの{場所|ばしょ}はどこですか。',
      aide: 'Quel endroit de ta ville conseilles-tu en hiver ?',
      words: [w('{景色|けしき}', 'paysage'), w('{並|なら}ぶ', 'faire la queue'), w('{雰囲気|ふんいき}', 'ambiance')],
    },
    {
      id: 'A11',
      ja: '{寒|さむ}い{日|ひ}の{家|いえ}での{過|す}ごし{方|かた}で、おすすめは{何|なん}ですか。',
      aide: 'Que conseilles-tu de faire chez soi quand il fait froid ?',
      words: [w('のんびり', 'tranquillement'), w('{毛布|もうふ}', 'couverture'), w('{落|お}ち{着|つ}く', 'se sentir apaisé')],
    },
    {
      id: 'A12',
      ja: '{今年|ことし}、{誰|だれ}かに{勧|すす}めたい{趣味|しゅみ}はありますか。',
      aide: 'Quel loisir aimerais-tu conseiller à quelqu’un cette année ?',
      words: [w('{趣味|しゅみ}', 'loisir'), w('{道具|どうぐ}', 'matériel'), w('{夢中|むちゅう}になる', 'se passionner')],
    },
  ],
  dialogue: [
    {
      id: 'D7',
      ja: '{場面|ばめん}：{会社|かいしゃ}。{一月|いちがつ}の{最初|さいしょ}の{出勤日|しゅっきんび}です。\n{同僚|どうりょう}「{明|あ}けましておめでとうございます。お{正月|しょうがつ}はゆっくりできましたか。」\nあなた「…」',
      aide: 'À la reprise, un collègue demande si tu as pu te reposer.',
      words: [w('{仕事始|しごとはじ}め', 'reprise du travail'), w('{帰省|きせい}', 'retour dans sa famille'), w('{疲|つか}れが{取|と}れる', 'se remettre de sa fatigue')],
    },
    {
      id: 'D8',
      ja: '{場面|ばめん}：{神社|じんじゃ}。{友達|ともだち}と{初詣|はつもうで}に{来|き}ています。\n{友達|ともだち}「おみくじ、どうだった？{私|わたし}は{小吉|しょうきち}だったよ。」\nあなた「…」',
      aide: 'Au sanctuaire, ton amie demande ce que dit ton omikuji (ton décontracté).',
      words: [w('{大吉|だいきち}', 'très bonne fortune'), w('{運|うん}', 'chance'), w('{願|ねが}い{事|ごと}', 'vœu')],
    },
    {
      id: 'D9',
      ja: '{場面|ばめん}：デパート。セールをしています。\n{店員|てんいん}「こちらのコートは{今日|きょう}まで{半額|はんがく}です。よかったら{着|き}てみますか。」\nあなた「…」',
      aide: 'En soldes, une vendeuse te propose d’essayer un manteau à moitié prix.',
      words: [w('{試着|しちゃく}', 'essayage'), w('{似合|にあ}う', 'aller bien'), w('{迷|まよ}う', 'hésiter')],
    },
    {
      id: 'D10',
      ja: '{場面|ばめん}：{病院|びょういん}の{受付|うけつけ}。\n{受付|うけつけ}の{人|ひと}「{今日|きょう}はどうされましたか。」\nあなた「…」',
      aide: 'À l’accueil de l’hôpital, on te demande ce qui t’amène (scène inventée).',
      words: [w('{喉|のど}', 'gorge'), w('{症状|しょうじょう}', 'symptôme'), w('{保険証|ほけんしょう}', 'carte d’assurance')],
    },
    {
      id: 'D11',
      ja: '{場面|ばめん}：{家|いえ}の{前|まえ}。{朝|あさ}、{大雪|おおゆき}が{降|ふ}りました。\n{隣|となり}の{人|ひと}「すごい{雪|ゆき}ですね。よかったら、このシャベル、{使|つか}いますか。」\nあなた「…」',
      aide: 'Ton voisin te propose sa pelle pour déneiger.',
      words: [w('{雪|ゆき}かき', 'déneigement'), w('{助|たす}かる', 'ça m’aide beaucoup'), w('{借|か}りる', 'emprunter')],
    },
    {
      id: 'D12',
      ja: '{場面|ばめん}：{居酒屋|いざかや}。{新年会|しんねんかい}です。\n{先輩|せんぱい}「{今年|ことし}の{目標|もくひょう}は{何|なに}？」\nあなた「…」',
      aide: 'À la fête du Nouvel An, un collègue plus ancien demande ton objectif.',
      words: [w('{挑戦|ちょうせん}', 'défi'), w('{資格|しかく}', 'certification'), w('{目指|めざ}す', 'viser')],
    },
  ],
  description: [
    {
      id: 'E7',
      ja: '{一月一日|いちがつついたち}にしたことを、{順番|じゅんばん}に{説明|せつめい}してください。',
      aide: 'Raconte dans l’ordre ce que tu as fait le 1er janvier.',
      words: [w('まず', 'd’abord'), w('それから', 'ensuite'), w('{最後|さいご}に', 'pour finir')],
    },
    {
      id: 'E8',
      ja: '{今朝|けさ}の{外|そと}の{様子|ようす}を{説明|せつめい}してください。',
      aide: 'Décris dehors ce matin (froid, lumière, bruits).',
      words: [w('{息|いき}が{白|しろ}い', 'on voit son souffle'), w('{霜|しも}', 'givre'), w('{日差|ひざ}し', 'rayons du soleil')],
    },
    {
      id: 'E9',
      ja: '{冬|ふゆ}によく{着|き}る{服|ふく}を{説明|せつめい}してください。',
      aide: 'Décris ce que tu portes souvent en hiver.',
      words: [w('{重|かさ}ね{着|ぎ}', 'superposer les vêtements'), w('{手袋|てぶくろ}', 'gants'), w('{肌触|はだざわ}り', 'toucher d’un tissu')],
    },
    {
      id: 'E10',
      ja: 'あなたの{家|いえ}で{一番|いちばん}{暖|あたた}かい{場所|ばしょ}は、どんなところですか。',
      aide: 'Décris l’endroit le plus chaud de chez toi.',
      words: [w('{日当|ひあ}たり', 'ensoleillement'), w('{居心地|いごこち}がいい', 'on s’y sent bien'), w('{丸|まる}くなる', 'se rouler en boule')],
    },
    {
      id: 'E11',
      ja: '{最近|さいきん}{食|た}べたおいしいものの{見|み}た{目|め}と{味|あじ}を{説明|せつめい}してください。',
      aide: 'Décris l’aspect et le goût de quelque chose de bon que tu as mangé.',
      words: [w('{湯気|ゆげ}', 'vapeur'), w('{香|かお}り', 'parfum'), w('{歯|は}ごたえ', 'texture sous la dent')],
    },
    {
      id: 'E12',
      ja: '{今|いま}、テーブルの{上|うえ}や{台所|だいどころ}にあるものを{説明|せつめい}してください。',
      aide: 'Décris ce qui est posé sur la table ou dans la cuisine (pense à 〜てある).',
      words: [w('{置|お}いてある', 'être posé'), w('{並|なら}べてある', 'être aligné'), w('しまってある', 'être rangé')],
    },
  ],
  opinion: [
    {
      id: 'O7',
      ja: '「{新年|しんねん}の{目標|もくひょう}は、{立|た}てたほうがいい。」',
      aide: 'Il vaut mieux se fixer des objectifs au Nouvel An.',
      words: [w('{立|た}てる', 'établir (un plan)'), w('{達成|たっせい}', 'réussite d’un but'), w('きっかけ', 'occasion, déclic')],
    },
    {
      id: 'O8',
      ja: '「{冬|ふゆ}より{夏|なつ}のほうが{過|す}ごしやすい。」',
      aide: 'L’été est plus agréable à vivre que l’hiver.',
      words: [w('{蒸|む}し{暑|あつ}い', 'chaud et humide'), w('{冷|ひ}える', 'se refroidir'), w('{体調|たいちょう}', 'état de forme')],
    },
    {
      id: 'O9',
      ja: '「{年賀状|ねんがじょう}は、メールで{十分|じゅうぶん}だ。」',
      aide: 'Pour les vœux, un e-mail suffit.',
      words: [w('{手間|てま}', 'effort, peine'), w('{手書|てが}き', 'écrit à la main'), w('{気持|きも}ち', 'sentiment')],
    },
    {
      id: 'O10',
      ja: '「{朝早|あさはや}く{起|お}きる{生活|せいかつ}は、{体|からだ}にいい。」',
      aide: 'Se lever tôt est bon pour la santé.',
      words: [w('{睡眠|すいみん}', 'sommeil'), w('{夜更|よふ}かし', 'veiller tard'), w('{規則正|きそくただ}しい', 'régulier')],
    },
    {
      id: 'O11',
      ja: '「プレゼントは、{物|もの}より{経験|けいけん}のほうがうれしい。」',
      aide: 'En cadeau, une expérience fait plus plaisir qu’un objet.',
      words: [w('{思|おも}い{出|で}', 'souvenir'), w('{体験|たいけん}', 'expérience vécue'), w('{形|かたち}に{残|のこ}る', 'laisser une trace matérielle')],
    },
    {
      id: 'O12',
      ja: '「{困|こま}っている{人|ひと}がいたら、{知|し}らない{人|ひと}でも{助|たす}けるべきだ。」',
      aide: 'Il faut aider quelqu’un en difficulté, même un inconnu.',
      words: [w('{声|こえ}をかける', 'adresser la parole'), w('{勇気|ゆうき}', 'courage'), w('おせっかい', 'se mêler de ce qui ne nous regarde pas')],
    },
  ],
}

/** Les banques, dans l'ordre : chaque mois, une nouvelle est ajoutée à la suite (les textes ne bougent jamais de place). */
const BANKS = [
  { from: '2026-12', texts: BANK_2026_12 },
  { from: '2027-01', texts: BANK_2027_01 },
]

/** Les textes d'un format déjà parus le jour `day` : une banque ne sort pas avant son mois (S5.7). */
export function situationsOf(format: FormatId, day: string): Situation[] {
  // La première banque sert aussi aux jours d'avant elle.
  return BANKS.filter((bank, i) => i === 0 || bank.from <= day.slice(0, 7)).flatMap((bank) => bank.texts[format] ?? [])
}

/** Premier jour de la première banque : le nombre de fois où un format est déjà passé depuis ce jour fixe le texte du jour. */
const REF_DAY = dayNumber('2026-12-01')

function dayId(n: number): string {
  return new Date(n * 86400000).toISOString().slice(0, 10)
}

/** La mise en situation du jour pour un jour donné (null pour le journal libre). */
export function situationOfDay(id: string): Situation | null {
  const format = formatOfDay(id)
  const list = situationsOf(format, id)
  if (list.length === 0) return null
  const n = dayNumber(id)
  let count = 0
  if (n >= REF_DAY) {
    for (let d = REF_DAY; d < n; d++) if (formatOfDay(dayId(d)) === format) count++
  } else {
    // Avant le premier jour de la banque : on remonte à reculons depuis ses derniers textes.
    for (let d = n; d < REF_DAY; d++) if (formatOfDay(dayId(d)) === format) count--
  }
  return list[((count % list.length) + list.length) % list.length]
}

/**
 * Le texte à montrer pour un jour (S7.7). Un texte n'est consommé que si une entrée a été écrite avec lui :
 * un jour de repos ne fait rien perdre, son texte attend le prochain jour du même format.
 * Une entrée écrite avant S7.7 n'a pas d'identifiant : elle avait vu le texte fixé par la date.
 * Banque finie : on recommence par le texte le moins utilisé, dans l'ordre.
 */
export function situationFor(id: string, entries: Entry[]): Situation | null {
  const format = formatOfDay(id)
  const list = situationsOf(format, id)
  if (list.length === 0) return null
  const uses = new Map<string, number>()
  for (const e of entries) {
    if (!e.text.trim() || !e.format || e.format === 'journal') continue
    const seen = e.situationId ?? situationOfDay(e.id)?.id
    // Le jour demandé est déjà écrit : il garde son texte.
    if (e.id === id) return list.find((s) => s.id === seen) ?? situationOfDay(id)
    if (seen) uses.set(seen, (uses.get(seen) ?? 0) + 1)
  }
  const count = (s: Situation) => uses.get(s.id) ?? 0
  return list.reduce((best, s) => (count(s) < count(best) ? s : best))
}

/** Pour les tests : le nombre de textes par format. */
export function bankSizes(day: string): Record<FormatId, number> {
  return Object.fromEntries(FORMAT_IDS.map((f) => [f, situationsOf(f, day).length])) as Record<FormatId, number>
}

/** Les mots d'un texte, au format des mots du jour (le balisage devient mot + lecture). */
export function situationWords(situation: Situation | null): { ja: string; reading: string; fr: string }[] {
  if (!situation?.words) return []
  return situation.words.map((w) => {
    const parts = parseMarkup(w.ja)
    const hasRuby = parts.some((p) => p.type === 'ruby')
    return {
      ja: plainText(w.ja),
      reading: hasRuby ? parts.map((p) => (p.type === 'ruby' ? p.reading : p.text)).join('') : '',
      fr: w.fr,
    }
  })
}
