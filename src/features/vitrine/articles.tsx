import { A, Astuce, BlocInscription, BoutonTelecharger, Etapes, Liste, P, Section } from "./content";

/**
 * Articles du site : contenus de fond (sécurité, modèles, organisation) qui
 * répondent aux recherches des responsables de battue. Chaque article cite ses
 * sources et affiche ses dates ; à relire avant publication et à tenir à jour.
 */
export type Article = {
  slug: string;
  titre: string;
  /** Titre court (cartes, fil d'Ariane). */
  court: string;
  metaTitre: string;
  description: string;
  /** Dates ISO (AAAA-MM-JJ). */
  publieLe: string;
  modifieLe: string;
  /** Temps de lecture estimé, en minutes. */
  lecture: number;
  intro: React.ReactNode;
  contenu: () => React.ReactNode;
  sources: { label: string; href: string }[];
};

/** Tableau d'exemple (données fictives) des articles. */
function TableauExemple({
  entetes,
  lignes,
}: {
  entetes: string[];
  lignes: string[][];
}) {
  const cell = "border border-border px-2 py-1.5";
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse text-left text-sm">
        <thead>
          <tr className="bg-card">
            {entetes.map((h) => (
              <th key={h} className={cell}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="text-ink-soft">
          {lignes.map((l) => (
            <tr key={l[0] + l[1]}>
              {l.map((c, i) => (
                <td key={i} className={cell}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const SOURCES_COMMUNES = [
  {
    label:
      "Office français de la biodiversité (OFB) — Chasse : l'OFB mobilisé pour une pratique sûre et durable",
    href: "https://ofb.gouv.fr/actualites/chasse-ofb-mobilise-pour-une-pratique-sure-et-durable",
  },
  {
    label: "Fédération nationale des chasseurs",
    href: "https://www.chasseurdefrance.com",
  },
];

export const ARTICLES: Article[] = [
  {
    slug: "consignes-de-securite-battue",
    court: "Consignes de sécurité en battue",
    titre: "Consignes de sécurité en battue : les règles et un modèle à copier",
    metaTitre: "Consignes de sécurité en battue : règles et modèle",
    description:
      "Les consignes de sécurité à rappeler avant chaque battue au grand gibier : tenue, angle de 30°, tir fichant, armes, postes. Modèle prêt à copier.",
    publieLe: "2026-10-21",
    modifieLe: "2026-10-21",
    lecture: 6,
    intro:
      "Avant chaque battue, le responsable rappelle les consignes de sécurité au rond de rendez-vous. Voici les règles essentielles, et un modèle à adapter à votre territoire.",
    contenu: () => (
      <>
        <Section titre="Pourquoi rappeler les consignes à chaque battue ?">
          <P>
            La battue au grand gibier réunit de nombreux chasseurs, traqueurs et
            chiens sur un même territoire, souvent avec une visibilité réduite.
            La plupart des accidents de chasse relèvent d&apos;un manquement aux
            règles de sécurité : tir sans identification, tir dans l&apos;axe
            d&apos;un poste voisin, arme chargée hors de l&apos;action de
            chasse. L&apos;Office français de la biodiversité publie chaque
            année un bilan des accidents qui le rappelle.
          </P>
          <P>
            Le rappel des consignes au rond de rendez-vous est donc un moment
            clé, et beaucoup de schémas départementaux de gestion cynégétique
            (SDGC) en font une obligation. Faire signer les participants après
            ce rappel permet aussi de garder la trace qu&apos;ils en ont pris
            connaissance.
          </P>
        </Section>

        <Section titre="Les règles essentielles">
          <Liste
            items={[
              <>
                <strong>Être vu</strong> : vêtement ou gilet orange fluo pour
                tous les participants, chasseurs comme traqueurs. Le port
                d&apos;effets fluorescents est souvent imposé par le SDGC ou un
                arrêté préfectoral.
              </>,
              <>
                <strong>Identifier avant de tirer</strong> : ne tirer que sur un
                animal formellement identifié, jamais sur une forme, un bruit ou
                un mouvement de végétation.
              </>,
              <>
                <strong>Respecter l&apos;angle de 30°</strong> : ne jamais tirer
                dans un angle de 30° de part et d&apos;autre de la ligne qui
                relie son poste aux postes voisins. Repérer ses voisins et
                matérialiser cet angle en arrivant au poste.
              </>,
              <>
                <strong>Tir fichant uniquement</strong> : la balle doit se
                planter dans le sol à faible distance. Pas de tir à
                l&apos;horizontale, ni en direction d&apos;une route, d&apos;un
                chemin, d&apos;une habitation ou d&apos;une ligne de crête.
              </>,
              <>
                <strong>Rester à son poste</strong> : ne pas le quitter avant le
                signal de fin de traque, et ne pas changer de place sans
                prévenir ses voisins.
              </>,
              <>
                <strong>Arme déchargée hors action de chasse</strong> :
                chargement uniquement une fois au poste et au signal de début,
                déchargement au signal de fin et pour tout déplacement,
                franchissement d&apos;obstacle ou montée en véhicule.
              </>,
              <>
                <strong>Signalisation</strong> : panneaux « chasse en cours »
                posés aux accès et sur les routes qui traversent la zone
                chassée.
              </>,
              <>
                <strong>Lucidité</strong> : aucune consommation d&apos;alcool ni
                de stupéfiants avant ou pendant la battue.
              </>,
            ]}
          />
        </Section>

        <Section titre="Modèle de consignes à copier">
          <P>
            À adapter à votre territoire (signaux, zones interdites au tir,
            espèces), puis à coller dans les réglages de votre cahier :
          </P>
          <pre className="overflow-x-auto rounded-2xl border border-border bg-card p-5 text-[15px] leading-relaxed whitespace-pre-wrap text-ink-soft">
            {`1. Port obligatoire d'un gilet ou vêtement orange fluo pour tous.
2. Arme chargée uniquement au poste, après le signal de début de traque.
3. Repérer ses voisins et respecter l'angle de 30° : aucun tir dans leur direction.
4. Tir fichant uniquement ; aucun tir vers les routes, chemins et habitations.
5. Ne tirer que sur un animal formellement identifié.
6. Ne pas quitter son poste avant le signal de fin de traque.
7. Arme déchargée pour tout déplacement et à la fin de chaque traque.
8. Signaler tout animal blessé au responsable ; pas de recherche seul.
9. Alcool et stupéfiants interdits avant et pendant la battue.
10. Respect des consignes du responsable de battue, qui peut exclure tout contrevenant.`}
          </pre>
          <Astuce>
            Dans Cahier de battue, ces consignes s&apos;affichent en tête de
            chaque battue, et chaque participant les accepte en signant le
            pointage. Voir{" "}
            <A href="/guide/organiser-une-battue">Organiser une battue</A>.
          </Astuce>
        </Section>

        <Section titre="Avant de valider vos consignes">
          <P>
            Les règles de sécurité peuvent être complétées localement par le
            schéma départemental de gestion cynégétique ou par arrêté
            préfectoral (couleur et type de vêtements, signalisation, zones
            protégées). Vérifiez les obligations de votre département auprès de
            votre fédération départementale des chasseurs.
          </P>
        </Section>
      </>
    ),
    sources: SOURCES_COMMUNES,
  },
  {
    slug: "modele-carnet-de-battue",
    court: "Feuille de battue à imprimer",
    titre: "Feuille de battue à imprimer (modèle PDF gratuit)",
    metaTitre: "Feuille de battue à imprimer (PDF)",
    description:
      "Feuille de battue gratuite à imprimer ou à enregistrer en PDF : informations du jour, consignes, pointage signé et tableau de chasse.",
    publieLe: "2026-10-21",
    modifieLe: "2026-10-21",
    lecture: 4,
    intro:
      "Vous cherchez une feuille de battue prête à remplir, ou un carnet de battue en PDF ? Voici un modèle gratuit à imprimer, et ce qu'il doit contenir pour être complet.",
    contenu: () => (
      <>
        <Section titre="Télécharger le modèle">
          <P>
            La feuille de battue tient sur une page A4 par battue :
            informations du jour, responsable, rappel des consignes, tableau de
            pointage à faire signer et tableau de chasse. Imprimez-en une par
            battue : elles forment votre carnet de battue sur la saison.
          </P>
          <div className="mt-1">
            <BoutonTelecharger href="/modele-carnet-de-battue">
              Ouvrir la feuille de battue à imprimer (PDF)
            </BoutonTelecharger>
          </div>
          <P>
            La feuille s&apos;ouvre dans une page prête à imprimer : cliquez
            ensuite sur « Imprimer / Enregistrer en PDF » pour obtenir le
            fichier PDF.
          </P>
        </Section>

        <BlocInscription emplacement="article-modele" />

        <Section titre="Ce que contient la fiche de battue">
          <Liste
            items={[
              "En-tête : société de chasse, territoire, saison, n° de battue.",
              "Informations du jour : date, lieu, heures de début et de fin, espèces chassées, responsable de battue.",
              "Encadré de rappel des consignes de sécurité.",
              "Pointage : nom, n° de permis, validation, assurance, rôle (posté, traqueur, accompagnant) et signature de chaque participant.",
              "Tableau de chasse : espèce, n° de bracelet, sexe, âge, poids et tireur.",
            ]}
          />
          <P>
            Besoin d&apos;un exemple ? Voyez une{" "}
            <A href="/articles/exemple-feuille-de-battue-remplie">
              feuille de battue remplie
            </A>
            , ou le détail de ce qu&apos;il faut noter sur{" "}
            <A href="/articles/fiche-de-battue-que-noter">
              une fiche de battue
            </A>
            .
          </P>
          <P>
            Pour rédiger le rappel des consignes, inspirez-vous de notre{" "}
            <A href="/articles/consignes-de-securite-battue">
              modèle de consignes de sécurité
            </A>
            .
          </P>
        </Section>

        <Section titre="Les limites du carnet papier">
          <P>
            Le papier fait l&apos;affaire, mais il faut recopier chaque saison
            les permis et assurances, il supporte mal la pluie, et le bilan de
            fin de saison demande des heures de ressaisie. Le partage du gibier
            et les cotisations finissent souvent sur une feuille à part.
          </P>
          <Astuce>
            Cahier de battue reprend exactement cette feuille sur téléphone : fiches
            des chasseurs saisies une fois, signature au doigt, tableau de
            chasse et partage du gibier, même sans réseau, puis export Excel en
            fin de saison. C&apos;est gratuit :{" "}
            <A href="/inscription">créer mon cahier</A>.
          </Astuce>
        </Section>
      </>
    ),
    sources: [
      {
        label: "Fédération nationale des chasseurs",
        href: "https://www.chasseurdefrance.com",
      },
    ],
  },
  {
    slug: "role-du-responsable-de-battue",
    court: "Le responsable de battue",
    titre: "Le responsable de battue : rôle, missions et délégation",
    metaTitre: "Responsable de battue : rôle, missions et délégation",
    description:
      "Qui est le responsable de battue, quelles sont ses missions avant, pendant et après la battue, et comment fonctionne la délégation de pouvoir.",
    publieLe: "2026-10-21",
    modifieLe: "2026-10-21",
    lecture: 5,
    intro:
      "Chaque battue a un responsable, garant de son organisation et de la sécurité. Voici ce que recouvre ce rôle, de la préparation au bilan.",
    contenu: () => (
      <>
        <Section titre="Qui est le responsable de battue ?">
          <P>
            C&apos;est la personne qui dirige la battue et en assume
            l&apos;organisation. Le plus souvent, c&apos;est le président de la
            société de chasse ou de l&apos;ACCA, détenteur du droit de chasse.
            Il peut confier ce rôle, pour une journée, à un autre chasseur
            expérimenté par une délégation de pouvoir écrite.
          </P>
          <P>
            Les conditions exactes (qualification, formation, obligations)
            dépendent du schéma départemental de gestion cynégétique et du
            règlement intérieur de la société : renseignez-vous auprès de votre
            fédération départementale.
          </P>
        </Section>

        <Section titre="Ses missions, étape par étape">
          <Etapes
            items={[
              {
                titre: "Préparer",
                texte:
                  "Choisir les secteurs et les postes, vérifier le plan de chasse et les bracelets disponibles, prévoir la signalisation « chasse en cours ».",
              },
              {
                titre: "Accueillir et vérifier",
                texte:
                  "Au rond de rendez-vous, contrôler les permis, validations et assurances, et accueillir les invités et leur parrain.",
              },
              {
                titre: "Rappeler les consignes",
                texte:
                  "Lire les consignes de sécurité, annoncer les signaux de début et de fin, puis faire signer le carnet de battue.",
              },
              {
                titre: "Diriger la battue",
                texte:
                  "Placer les postes, coordonner les traqueurs et les chiens, faire respecter les règles et exclure tout contrevenant.",
              },
              {
                titre: "Clôturer",
                texte:
                  "Noter chaque animal prélevé et son bracelet, organiser le partage de la venaison et compléter le carnet.",
              },
            ]}
          />
        </Section>

        <Section titre="La délégation de pouvoir">
          <P>
            Lorsque le président ne dirige pas la battue, il délègue cette
            responsabilité par écrit : la délégation précise le territoire, la
            saison, la date et le délégué, et elle est signée par les deux
            parties. Les responsabilités liées à l&apos;organisation de la
            battue incombent alors au délégué.
          </P>
          <Astuce>
            Dans Cahier de battue, la délégation apparaît automatiquement dès
            que le responsable n&apos;est pas le président : le texte est
            prérempli et les deux parties signent à l&apos;écran. Voir{" "}
            <A href="/guide/organiser-une-battue">Organiser une battue</A>.
          </Astuce>
        </Section>

        <Section titre="Ses outils">
          <P>
            Le carnet de battue est l&apos;outil central du responsable : il
            prouve que les consignes ont été rappelées, qui était présent et ce
            qui a été prélevé. Pour en préparer un, consultez notre{" "}
            <A href="/articles/modele-carnet-de-battue">
              modèle de carnet de battue
            </A>{" "}
            et nos{" "}
            <A href="/articles/consignes-de-securite-battue">
              consignes de sécurité
            </A>
            .
          </P>
        </Section>
      </>
    ),
    sources: SOURCES_COMMUNES,
  },
  {
    slug: "exemple-feuille-de-battue-remplie",
    court: "Exemple de feuille de battue remplie",
    titre: "Exemple de feuille de battue remplie (données fictives)",
    metaTitre: "Exemple de feuille de battue remplie",
    description:
      "Un exemple de feuille de battue remplie, ligne par ligne : informations du jour, pointage signé et tableau de chasse. Données fictives, à titre d'illustration.",
    publieLe: "2026-12-17",
    modifieLe: "2026-12-17",
    lecture: 5,
    intro:
      "Une feuille de battue vierge, c'est simple. Remplie correctement, c'est mieux : voici un exemple complet, avec des données fictives, et les points qui comptent à chaque ligne.",
    contenu: () => (
      <>
        <Section titre="Ce que montre cet exemple">
          <P>
            Les noms, numéros de permis et de bracelet ci-dessous sont inventés :
            ils servent uniquement à montrer comment remplir chaque case. Pour
            une feuille vierge, ouvrez notre{" "}
            <A href="/articles/modele-carnet-de-battue">
              feuille de battue à imprimer
            </A>
            .
          </P>
        </Section>

        <Section titre="1. Les informations du jour">
          <P>
            C&apos;est l&apos;en-tête de la feuille : il situe la battue dans le
            temps et dans l&apos;espace. Sans lui, la feuille n&apos;a plus de
            valeur le jour où il faut la retrouver.
          </P>
          <Liste
            items={[
              "Société de chasse / ACCA : ACCA de Valbrune (fictive).",
              "Territoire et secteur : bois des Ormes, secteur nord.",
              "Date : samedi 15 novembre 2025, feuille n° 7 de la saison 2025-2026.",
              "Heures : début à 9 h 30, fin à 12 h 45.",
              "Espèces chassées : sanglier, chevreuil.",
              "Responsable de battue : Jean Martin (fictif), président de l'ACCA.",
            ]}
          />
          <P>
            Précisez le numéro de feuille : il permet de retrouver une battue
            précise et de vérifier qu&apos;aucune n&apos;a été oubliée dans la
            saison.
          </P>
        </Section>

        <Section titre="2. Le pointage signé">
          <P>
            Chaque participant est noté, avec son rôle, avant le départ et après
            le rappel des consignes. Voici trois lignes d&apos;exemple :
          </P>
          <TableauExemple
            entetes={[
              "N°",
              "Nom Prénom",
              "N° permis",
              "Validation",
              "Assurance",
              "Rôle",
              "Signature",
            ]}
            lignes={[
              ["1", "Durand Paul", "00-0000-0001", "2025-26", "Oui (contrat 4512)", "P", "signé"],
              ["2", "Lambert Sophie", "00-0000-0002", "2025-26", "Oui (contrat 7788)", "T", "signé"],
              ["3", "Petit Marc (invité de P. Durand)", "00-0000-0003", "2025-26", "Oui (contrat 3301)", "P", "signé"],
            ]}
          />
          <Liste
            items={[
              <>
                <strong>Rôle</strong> : P pour posté, T pour traqueur, A pour
                accompagnant.
              </>,
              <>
                <strong>Invité</strong> : on note le nom de son parrain, comme
                pour Marc Petit ci-dessus.
              </>,
              <>
                <strong>Signature</strong> : elle vaut reconnaissance des
                consignes. Une ligne sans signature est une ligne à ne pas
                laisser partir en battue.
              </>,
            ]}
          />
        </Section>

        <Section titre="3. Le tableau de chasse">
          <P>
            Une ligne par animal prélevé, notée au fur et à mesure plutôt que le
            soir de mémoire :
          </P>
          <TableauExemple
            entetes={[
              "Espèce",
              "N° de bracelet",
              "Sexe",
              "Âge",
              "Poids (kg)",
              "Tireur",
            ]}
            lignes={[
              ["Sanglier", "SG 0412", "Mâle", "Jeune", "62", "P. Durand"],
              ["Chevreuil", "CH 0187", "Femelle", "Adulte", "21", "M. Petit"],
            ]}
          />
          <P>
            Le numéro de bracelet est la case la plus importante : il relie
            l&apos;animal au plan de chasse. Vérifiez-le avant de signer la
            feuille. Pour la suite (partage de la venaison, bilan), voir{" "}
            <A href="/guide/tableau-de-chasse">le guide du tableau de chasse</A>.
          </P>
        </Section>

        <Section titre="4. La signature du responsable">
          <P>
            En bas de feuille, le responsable signe après avoir vérifié que
            tous les participants ont signé et que le tableau de chasse est
            complet. C&apos;est ce qui rend la feuille exploitable : en cas de
            contrôle ou de désaccord, elle montre qui était là, quelles
            consignes avaient été rappelées et ce qui a été prélevé. Pour le
            détail du pointage, voir{" "}
            <A href="/guide/pointage-et-signatures">
              le guide du pointage et des signatures
            </A>
            .
          </P>
        </Section>

        <Section titre="Les erreurs à éviter en remplissant la feuille">
          <Liste
            items={[
              "Écrire le numéro de bracelet de mémoire : relevez-le sur l'animal, au moment du prélèvement.",
              "Laisser la case « tireur » vide : elle sert au partage du gibier et au suivi du plan de chasse.",
              "Oublier de noter les participants arrivés en retard, ou partis avant la fin : l'heure d'arrivée compte autant que le nom.",
              "Écrire au crayon de papier ou au stylo à encre qui coule : préférez un stylo à bille, même sous la pluie.",
              "Ranger la feuille sans la relire : une minute de vérification évite de longues recherches en fin de saison.",
            ]}
          />
          <P>
            Une fois la feuille signée, rangez-la avec les autres de la saison :
            c&apos;est elle qui servira de base au bilan, au partage de la
            venaison et, le cas échéant, au compte rendu à la fédération.
          </P>
        </Section>

        <Section titre="Remplir à la main, ou sur téléphone">
          <P>
            Sur papier, il faut recopier les permis et assurances de chaque
            participant à chaque battue. Sur téléphone, les fiches sont saisies
            une seule fois et la feuille se remplit en quelques gestes.
          </P>
          <BlocInscription emplacement="article-exemple-feuille" />
        </Section>
      </>
    ),
    sources: [
      {
        label: "Fédération nationale des chasseurs",
        href: "https://www.chasseurdefrance.com",
      },
    ],
  },
  {
    slug: "fiche-de-battue-que-noter",
    court: "Fiche de battue : que noter ?",
    titre: "Fiche de battue : que faut-il y noter ?",
    metaTitre: "Fiche de battue : que faut-il y noter ?",
    description:
      "Que noter sur une fiche de battue : informations du jour, participants, consignes, signatures et tableau de chasse. La liste complète, point par point.",
    publieLe: "2026-12-17",
    modifieLe: "2026-12-17",
    lecture: 5,
    intro:
      "Fiche de battue, feuille de battue, carnet de battue : le nom change, le but reste le même. Voici ce qu'il faut y noter, et pourquoi.",
    contenu: () => (
      <>
        <Section titre="À quoi sert une fiche de battue ?">
          <P>
            Elle garde la trace d&apos;une journée de chasse collective : qui
            était présent, quelles consignes ont été rappelées, ce qui a été
            prélevé. Elle sert au responsable pour organiser et rendre compte, à
            la société pour son bilan de fin de saison, et à chacun en cas de
            contestation. Les exigences précises varient selon le schéma
            départemental de gestion cynégétique : vérifiez celles de votre
            département auprès de votre fédération.
          </P>
        </Section>

        <Section titre="Ce qu'il faut noter, bloc par bloc">
          <Etapes
            items={[
              {
                titre: "Les informations du jour",
                texte:
                  "Société de chasse ou ACCA, territoire et secteur, date, heures de début et de fin, espèces chassées, numéro de la battue dans la saison.",
              },
              {
                titre: "Le responsable de battue",
                texte:
                  "Son nom, et la délégation de pouvoir si ce n'est pas le président.",
              },
              {
                titre: "Les participants",
                texte:
                  "Nom et prénom, numéro de permis, validation de la saison, assurance, rôle (posté, traqueur, accompagnant), et le parrain pour un invité.",
              },
              {
                titre: "Les consignes de sécurité",
                texte:
                  "Le rappel fait au rond de rendez-vous, avec les éventuelles consignes particulières du jour (zone interdite au tir, signaux).",
              },
              {
                titre: "Les signatures",
                texte:
                  "Celle de chaque participant, qui reconnaît avoir pris connaissance des consignes, puis celle du responsable en fin de battue.",
              },
              {
                titre: "Le tableau de chasse",
                texte:
                  "Pour chaque animal : espèce, numéro de bracelet, sexe, âge, poids, tireur.",
              },
            ]}
          />
        </Section>

        <Section titre="Quand la remplir ?">
          <P>
            La fiche se remplit en trois temps, et non d&apos;un seul jet à la
            fin de la journée. Avant le départ, au rond de rendez-vous : les
            informations du jour, le pointage et les signatures, une fois les
            consignes rappelées. Pendant la battue : chaque prélèvement, noté
            dès que l&apos;animal est au sol et son bracelet posé. À la fin :
            la relecture par le responsable, qui vérifie que rien ne manque et
            signe.
          </P>
          <P>
            Ce découpage évite l&apos;erreur la plus courante, celle d&apos;un
            tableau de chasse reconstitué au café, quand chacun a déjà oublié
            qui a tiré quoi.
          </P>
        </Section>

        <Section titre="Les erreurs fréquentes">
          <Liste
            items={[
              "Oublier les heures de début et de fin, qui fixent le cadre de la battue.",
              "Faire signer avant le rappel des consignes : la signature perd son sens.",
              "Noter le tableau de chasse le soir, de mémoire : un bracelet inversé ou un poids manquant, et le bilan de saison ne tombe plus juste.",
              "Laisser un invité sans parrain indiqué.",
              "Perdre la feuille : sur papier, un carnet mouillé ou égaré, c'est une partie de la saison qui disparaît.",
            ]}
          />
          <Astuce>
            Pour voir à quoi ressemble une fiche bien remplie, consultez notre{" "}
            <A href="/articles/exemple-feuille-de-battue-remplie">
              exemple de feuille de battue remplie
            </A>
            .
          </Astuce>
        </Section>

        <Section titre="Un modèle prêt à imprimer">
          <P>
            Toutes ces rubriques figurent sur notre{" "}
            <A href="/articles/modele-carnet-de-battue">
              feuille de battue à imprimer (modèle PDF gratuit)
            </A>
            , prévue pour une page par battue. Pour rédiger le rappel des
            consignes, reportez-vous au{" "}
            <A href="/articles/consignes-de-securite-battue">
              modèle de consignes de sécurité
            </A>
            . Le rôle de celui qui signe en bout de chaîne est détaillé dans{" "}
            <A href="/articles/role-du-responsable-de-battue">
              Le responsable de battue
            </A>
            .
          </P>
        </Section>

        <Section titre="Le faire sur téléphone">
          <P>
            Les mêmes rubriques existent dans l&apos;application, avec les
            fiches des chasseurs saisies une seule fois et les signatures au
            doigt. Voir le guide{" "}
            <A href="/guide/carnet-de-battue">Le carnet de battue</A> et l&apos;aide{" "}
            <A href="/guide/organiser-une-battue">Organiser une battue</A>.
          </P>
          <BlocInscription emplacement="article-fiche-de-battue" />
        </Section>
      </>
    ),
    sources: [
      {
        label: "Fédération nationale des chasseurs",
        href: "https://www.chasseurdefrance.com",
      },
    ],
  },
];

export const articleParSlug = (slug: string) =>
  ARTICLES.find((a) => a.slug === slug);
