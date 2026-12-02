import React from 'react';
import { PageView } from '../types';
import { FileText, ArrowLeft } from 'lucide-react';
import { COMPANY_INFO } from '../data/servicesData';

interface CgvViewProps {
  onNavigate: (page: PageView) => void;
}

export const CgvView: React.FC<CgvViewProps> = ({ onNavigate }) => {
  const articles = [
    {
      num: 1,
      title: "Objet et champ d'application",
      content: (
        <p className="text-xs leading-relaxed">
          Les présentes Conditions Générales de Vente (CGV) régissent, sans restriction ni réserve, d'une part les ventes à distance d'outillage, d'équipements d'atelier et de pièces détachées proposées sur le site WAM Auto, et d'autre part les prestations de diagnostic électronique, d'entretien et de mécanique automobile à domicile réalisées par Mahdi Mouni (Entrepreneur Individuel exerçant sous le nom commercial WAM Auto, domicilié au {COMPANY_INFO.address}). Elles s'appliquent aux clients particuliers (consommateurs) comme aux clients professionnels.
        </p>
      ),
    },
    {
      num: 2,
      title: 'Prix',
      content: (
        <div className="space-y-2 text-xs leading-relaxed">
          <p>
            Les prix sont indiqués en euros (€). <strong>TVA non applicable, article 293 B du Code Général des Impôts (CGI).</strong>
          </p>
          <p>
            Pour la vente d'outillage et de pièces à distance, les frais de livraison applicables sont calculés et indiqués clairement au client avant la validation définitive de la commande.
          </p>
          <p>
            Pour les prestations à domicile, les tarifs de main-d'œuvre correspondent à la grille tarifaire affichée sur le site. Les pièces éventuellement nécessaires à l'intervention sont facturées en sus. Toute intervention sortant de la grille tarifaire fait l'objet d'un devis préalable soumis à l'accord du client avant exécution.
          </p>
        </div>
      ),
    },
    {
      num: 3,
      title: 'Commande et paiement',
      content: (
        <div className="space-y-2 text-xs leading-relaxed">
          <p>
            Pour l'outillage et les pièces, le client sélectionne les articles dans son panier, renseigne ses coordonnées et son mode de livraison, puis peut régler sa commande directement par <strong>paiement en ligne sécurisé par carte bancaire via Stripe</strong> (CB, Visa, Mastercard — les données bancaires sont chiffrées et ne transitent jamais par WAM Auto) ou, lorsque ce mode est choisi, effectuer le règlement lors de la <strong>remise en main propre</strong>. La commande devient ferme après confirmation de disponibilité et encaissement effectif du règlement.
          </p>
          <p>
            Pour les prestations à domicile, la réservation s'effectue par formulaire ou par téléphone avec confirmation du créneau et du tarif applicable. Le paiement des prestations est exigible à l'issue de l'intervention (hors cas « Pas de connexion = pas facturé »), ou selon les modalités convenues lors du devis pour les commandes de pièces spécifiques.
          </p>
        </div>
      ),
    },
    {
      num: 4,
      title: 'Livraison',
      content: (
        <ul className="list-disc pl-5 space-y-1.5 text-xs leading-relaxed">
          <li>
            <strong>Métropole Européenne de Lille (MEL) :</strong> remise en main propre ou livraison locale gratuite (0 €).
          </li>
          <li>
            <strong>Mondial Relay (Point Relais ou livraison à domicile) :</strong> pour les colis jusqu'à 30 kg emballés. La livraison en Point Relais est offerte dès 150 € d'achat selon l'offre en cours affichée sur le site.
          </li>
          <li>
            <strong>Transporteur sur devis :</strong> pour les colis lourds (supérieurs à 30 kg emballés) ou volumineux / expédiés sur palette, les frais d'expédition font l'objet d'un devis préalable.
          </li>
          <li>
            <strong>Réception du colis :</strong> en cas de colis endommagé, ouvert ou présentant une anomalie à la livraison, le client doit impérativement émettre des réserves écrites, précises et détaillées auprès du transporteur au moment de la réception et en informer WAM Auto dans les meilleurs délais.
          </li>
        </ul>
      ),
    },
    {
      num: 5,
      title: 'Droit de rétractation',
      content: (
        <div className="space-y-2 text-xs leading-relaxed">
          <p>
            <strong>Ventes à distance (outillage et pièces) :</strong> conformément à la réglementation en vigueur, le client consommateur dispose d'un délai de <strong>14 jours</strong> à compter de la réception du produit pour exercer son droit de rétractation, sans avoir à motiver sa décision. Les frais de retour demeurent à la charge du client. Le produit doit être retourné complet, non endommagé et en bon état dans son emballage d'origine. Le remboursement est effectué dans un délai maximum de <strong>14 jours</strong> après réception effective du produit retourné.
          </p>
          <p>
            <strong>Prestations à domicile :</strong> pour tout contrat conclu à distance ou hors établissement portant sur une prestation de services, le client consommateur dispose d'un délai de <strong>14 jours</strong> à compter de la conclusion du contrat, sauf s'il demande expressément que la prestation commence avant la fin de ce délai de rétractation ; dans ce cas, s'il se rétracte ensuite, il demeure redevable du montant correspondant à la part de prestation déjà réalisée jusqu'à la communication de sa décision de rétractation.
          </p>
        </div>
      ),
    },
    {
      num: 6,
      title: 'Garanties légales',
      content: (
        <div className="space-y-2 text-xs leading-relaxed">
          <p>
            Tous les produits vendus bénéficient de la <strong>garantie légale de conformité</strong> (articles L.217-3 et suivants du Code de la consommation, d'une durée de <strong>2 ans</strong> à compter de la livraison du bien) et de la <strong>garantie légale contre les vices cachés</strong> (articles 1641 et suivants du Code civil).
          </p>
          <p>
            Ces garanties légales s'appliquent indépendamment de l'éventuelle garantie commerciale constructeur indiquée sur la fiche de chaque produit.
          </p>
        </div>
      ),
    },
    {
      num: 7,
      title: 'Responsabilité (prestations)',
      content: (
        <p className="text-xs leading-relaxed">
          La prestation de diagnostic électronique constitue une mission d'analyse, de lecture des défauts et de conseil technique afin d'aider le client à identifier l'origine probable d'un dysfonctionnement. Aucune réparation mécanique ou remplacement de pièce n'est réalisé sans l'accord préalable explicite du client.
        </p>
      ),
    },
    {
      num: 8,
      title: 'Médiation de la consommation',
      content: (
        <p className="text-xs leading-relaxed">
          Conformément aux articles L.612-1 et suivants du Code de la consommation, en cas de litige non résolu par une réclamation écrite préalable auprès de WAM Auto, le client consommateur peut recourir gratuitement au médiateur de la consommation suivant : <strong>CM2C – Centre de la Médiation de la Consommation de Conciliateurs de Justice</strong>, 49 rue de Ponthieu, 75008 Paris – site internet :{' '}
          <a
            href="https://www.cm2c.net"
            target="_blank"
            rel="noopener noreferrer"
            className="text-amber-400 underline"
          >
            www.cm2c.net
          </a>{' '}
          (saisine en ligne).
        </p>
      ),
    },
    {
      num: 9,
      title: 'Données personnelles',
      content: (
        <p className="text-xs leading-relaxed">
          Les données collectées lors des commandes et prises de rendez-vous sont traitées conformément à notre{' '}
          <button
            type="button"
            onClick={() => {
              onNavigate('rgpd');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-amber-400 hover:text-amber-300 underline font-semibold cursor-pointer"
          >
            Politique de confidentialité (RGPD)
          </button>
          . Pour toute demande relative à vos données, contactez{' '}
          <a href={`mailto:${COMPANY_INFO.email}`} className="text-amber-400 underline">
            {COMPANY_INFO.email}
          </a>
          .
        </p>
      ),
    },
    {
      num: 10,
      title: 'Droit applicable',
      content: (
        <p className="text-xs leading-relaxed">
          Les présentes Conditions Générales de Vente sont soumises au <strong>droit français</strong>. En cas de différend, une résolution amiable sera recherchée en priorité avant toute action devant les juridictions compétentes.
        </p>
      ),
    },
    {
      num: 11,
      title: 'Opération promotionnelle « GTA 6 offert »',
      content: (
        <div className="space-y-2 text-xs leading-relaxed">
          <p>
            Du lancement de l’opération jusqu’au <strong>31 décembre 2026</strong> et dans la limite des <strong>10 premiers jeux disponibles</strong>, WAM Auto offre un exemplaire du jeu vidéo <strong>GTA 6</strong> (édition Standard, version <strong>PS5</strong> ou <strong>Xbox Series X|S</strong> au choix du client, valeur indicative 79,99 €) pour toute commande d’outillage atteignant un sous-total d’articles d’au moins <strong>500 €</strong> (hors frais de livraison) ou comprenant le <strong>Pack Night Garage</strong>.
          </p>
          <p>
            L’offre est limitée à <strong>1 jeu par commande</strong> et est strictement <strong>non cumulable avec la remise de -5 %</strong> (applicable uniquement aux commandes comprises entre 300 € et 499,99 € hors Pack Night Garage). Le choix de la console (PS5 ou Xbox Series) doit être renseigné au moment de la validation du panier.
          </p>
          <p>
            Le jeu est remis au client en version physique ou par code numérique officiel après validation définitive et encaissement intégral du paiement de la commande. En cas d’exercice du droit de rétractation ramenant le montant conservé de la commande sous le seuil d’éligibilité de 500 € (ou en cas de retour du Pack Night Garage), le bénéfice du jeu offert est annulé et celui-ci doit être restitué non descellé / non activé (ou sa valeur de 79,99 € sera déduite du remboursement). <em>GTA VI est une marque de Take-Two Interactive / Rockstar Games ; WAM Auto n’est ni affilié ni partenaire.</em>
          </p>
        </div>
      ),
    },
  ];

  return (
    <div className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-10">
      {/* Top Breadcrumb / Return */}
      <div>
        <button
          onClick={() => {
            onNavigate('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-amber-400 transition-colors cursor-pointer mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour à l'accueil</span>
        </button>

        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 text-xs font-semibold">
            <FileText className="w-3.5 h-3.5" />
            <span>Ventes à Distance &amp; Prestations à Domicile</span>
          </div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-white tracking-tight">
            Conditions Générales de Vente (CGV)
          </h1>
          <p className="text-sm text-neutral-400 leading-relaxed">
            Dernière mise à jour : 2 décembre 2026. Conditions applicables aux ventes d'outillage et aux prestations automobiles WAM Auto.
          </p>
        </div>
      </div>

      {/* Articles 1 to 10 */}
      <div className="space-y-6 text-neutral-300 text-sm leading-relaxed border-t border-neutral-800 pt-8">
        {articles.map((article) => (
          <section
            key={article.num}
            className="space-y-3 p-6 rounded-2xl bg-neutral-900/60 border border-neutral-800"
          >
            <h2 className="font-display font-bold text-lg text-white flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-lg bg-amber-400/20 text-amber-400 flex items-center justify-center text-xs shrink-0">
                {article.num}
              </span>
              <span>
                Article {article.num} — {article.title}
              </span>
            </h2>
            {article.content}
          </section>
        ))}
      </div>

      {/* Bottom Action */}
      <div className="pt-6 border-t border-neutral-800 flex flex-wrap items-center justify-between gap-4">
        <button
          onClick={() => {
            onNavigate('outillage');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold text-xs transition-colors cursor-pointer"
        >
          Accéder à la boutique outillage
        </button>
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <button
            onClick={() => {
              onNavigate('cgu');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-neutral-400 hover:text-white underline transition-colors cursor-pointer"
          >
            Mentions Légales &amp; CGU
          </button>
          <button
            onClick={() => {
              onNavigate('rgpd');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-neutral-400 hover:text-white underline transition-colors cursor-pointer"
          >
            Politique de Confidentialité (RGPD)
          </button>
        </div>
      </div>
    </div>
  );
};
