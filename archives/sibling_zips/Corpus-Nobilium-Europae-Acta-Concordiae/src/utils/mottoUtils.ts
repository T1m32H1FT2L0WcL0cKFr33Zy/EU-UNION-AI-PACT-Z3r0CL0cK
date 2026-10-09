import { House } from '../types';

export interface HouseMotto {
  latinOrNative: string;
  translationDe: string;
  sourceType: 'historical' | 'extracted' | 'traditional';
}

const HISTORICAL_MOTTOS: Record<string, HouseMotto> = {
  'habsburg': { latinOrNative: 'A.E.I.O.U. (Austriae Est Imperare Orbi Universo)', translationDe: 'Alles Erdreich ist Österreich untertan / Austria est imperare orbi universo', sourceType: 'historical' },
  'hohenzollern': { latinOrNative: 'Nihil Sine Deo', translationDe: 'Nichts ohne Gott', sourceType: 'historical' },
  'wittelsbach': { latinOrNative: 'In Treue fest', translationDe: 'Standhaft in Treue und Vaterlandsliebe', sourceType: 'historical' },
  'windsor': { latinOrNative: 'Honi soit qui mal y pense', translationDe: 'Ein Schelm, wer Böses dabei denkt', sourceType: 'historical' },
  'wettin': { latinOrNative: 'Providentiae Memor', translationDe: 'Eingedenk der Vorsehung', sourceType: 'historical' },
  'bourbon': { latinOrNative: 'Plus Ultra / Montjoie Saint-Denis', translationDe: 'Darüber hinaus / Für Krone und Volk', sourceType: 'historical' },
  'romanow': { latinOrNative: 'С нами Бог (S nami Bog)', translationDe: 'Gott ist mit uns', sourceType: 'historical' },
  'savoyen': { latinOrNative: 'F.E.R.T. (Foedere Et Religione Tenemur)', translationDe: 'Durch Bündnis und Glauben sind wir gebunden', sourceType: 'historical' },
  'nassau': { latinOrNative: 'Je maintiendrai', translationDe: 'Ich werde bewahren und aufrechterhalten', sourceType: 'historical' },
  'liechtenstein': { latinOrNative: 'Für Gott, Fürst und Vaterland', translationDe: 'In Treue zur souveränen Heimat', sourceType: 'historical' },
  'grimaldi': { latinOrNative: 'Deo Juvante', translationDe: 'Mit Gottes Hilfe', sourceType: 'historical' },
  'borromeo': { latinOrNative: 'Humilitas', translationDe: 'Demut, Würde und Sanftmut', sourceType: 'historical' },
  'medici': { latinOrNative: 'Festina Lente', translationDe: 'Eile mit Weile', sourceType: 'historical' },
  'este': { latinOrNative: 'Ab Insigni Virtute', translationDe: 'Durch erhabene Tugend', sourceType: 'historical' },
  'sforza': { latinOrNative: 'Merito et Tempore', translationDe: 'Durch Verdienst und rechten Zeitpunkt', sourceType: 'historical' },
  'oldenburg': { latinOrNative: 'Dominus Mihi Adjutor', translationDe: 'Der Herr ist mein Helfer', sourceType: 'historical' },
  'bernadotte': { latinOrNative: 'Folkets väl min högsta lag', translationDe: 'Das Wohl des Volkes mein oberstes Gesetz', sourceType: 'historical' },
  'fugger': { latinOrNative: 'Virtus et Labor', translationDe: 'Tugend und unermüdlicher Fleiß', sourceType: 'historical' },
  'thurn': { latinOrNative: 'Per Celeritatem et Fidem', translationDe: 'Durch Schnelligkeit und Treue', sourceType: 'historical' },
  'rothschild': { latinOrNative: 'Concordia, Integritas, Industria', translationDe: 'Eintracht, Integrität und Fleiß', sourceType: 'historical' },
  'wurttemberg': { latinOrNative: 'Furchtlos und trew', translationDe: 'Furchtlos und treu', sourceType: 'historical' },
  'baden': { latinOrNative: 'Fidelitas', translationDe: 'Treue und Beständigkeit', sourceType: 'historical' },
  'hessen': { latinOrNative: 'Bereit sein ist alles', translationDe: 'Allzeit wachsam und bereit', sourceType: 'historical' },
  'sachsen': { latinOrNative: 'Providentiae Memor', translationDe: 'Eingedenk der Vorsehung', sourceType: 'historical' },
  'braunschweig': { latinOrNative: 'Nec Aspera Terrent', translationDe: 'Auch raue Zeiten schrecken nicht', sourceType: 'historical' },
  'orleans': { latinOrNative: 'J\'attends mon heure', translationDe: 'Ich erwarte meine Stunde im Dienste des Landes', sourceType: 'historical' },
  'rohan': { latinOrNative: 'Roi ne puis, prince ne daigne, Rohan suis', translationDe: 'König kann ich nicht sein, Fürst geruhe ich nicht, Rohan bin ich', sourceType: 'historical' },
  'colonna': { latinOrNative: 'Incorota Semper', translationDe: 'Stets unerschüttert wie die Säule', sourceType: 'historical' },
  'orsini': { latinOrNative: 'In Te Domine Speravi', translationDe: 'Auf dich, o Herr, habe ich gehofft', sourceType: 'historical' },
  'doria': { latinOrNative: 'Virtus in Arduis', translationDe: 'Tugend in schwierigen Zeiten', sourceType: 'historical' }
};

const TRADITIONAL_MOTTOS: HouseMotto[] = [
  { latinOrNative: 'Virtute et Constantia', translationDe: 'Durch Tugend und Unerschütterlichkeit', sourceType: 'traditional' },
  { latinOrNative: 'Pax et Concordia Europae', translationDe: 'Friede und europäische Eintracht', sourceType: 'traditional' },
  { latinOrNative: 'Soli Deo Gloria', translationDe: 'Gott allein gebührt die Ehre', sourceType: 'traditional' },
  { latinOrNative: 'Pro Fide et Patria', translationDe: 'Für den Glauben und das Vaterland', sourceType: 'traditional' },
  { latinOrNative: 'Fortis et Liber', translationDe: 'Stark, standhaft und frei', sourceType: 'traditional' },
  { latinOrNative: 'Sapientia et Doctrina', translationDe: 'Weisheit, Wissen und Verantwortung', sourceType: 'traditional' },
  { latinOrNative: 'In Hoc Signo Vinces', translationDe: 'In diesem Zeichen wirst du siegen', sourceType: 'traditional' },
  { latinOrNative: 'Fortuna Favet Fortibus', translationDe: 'Das Glück begünstigt die Tapferen', sourceType: 'traditional' },
  { latinOrNative: 'Nec Aspera Terrent', translationDe: 'Auch die schwersten Klippen schrecken nicht', sourceType: 'traditional' },
  { latinOrNative: 'Ad Astra Per Aspera', translationDe: 'Durch mühsame Pfade zu den Sternen', sourceType: 'traditional' },
  { latinOrNative: 'Nobilitas Sola Est Virtus', translationDe: 'Die einzige wahre Nobilität ist die Tugend', sourceType: 'traditional' },
  { latinOrNative: 'Per Aspera Ad Concordiam', translationDe: 'Durch Herausforderungen zur Eintracht', sourceType: 'traditional' },
  { latinOrNative: 'Servata Fide Complexus', translationDe: 'Im Bewahren der Treue vereint', sourceType: 'traditional' },
  { latinOrNative: 'Veritas et Iustitia', translationDe: 'Wahrheit, Recht und Gerechtigkeit', sourceType: 'traditional' },
  { latinOrNative: 'Clarior e Tenebris', translationDe: 'Strahlender aus der Finsternis hervorgehend', sourceType: 'traditional' },
  { latinOrNative: 'Constans et Fidelis', translationDe: 'Beständig, treu und pflichtbewusst', sourceType: 'traditional' },
  { latinOrNative: 'Sub Umbra Alarum Tuarum', translationDe: 'Unter dem schützenden Schatten deiner Flügel', sourceType: 'traditional' },
  { latinOrNative: 'Semper Vigilans et Iustus', translationDe: 'Stets wachsam und gerecht im Urteil', sourceType: 'traditional' },
  { latinOrNative: 'Aequitas et Clementia', translationDe: 'Gleichmaß, Milde und diplomatische Weisheit', sourceType: 'traditional' },
  { latinOrNative: 'In Utrumque Paratus', translationDe: 'Auf jeden Wandel des Schicksals vorbereitet', sourceType: 'traditional' }
];

export function getHouseMotto(house: House): HouseMotto {
  // 1. Check if crestMotif explicitly contains a motto
  if (house.crestMotif) {
    const motif = house.crestMotif;
    const mottoMatch = motif.match(/(?:Motto|Familienmotto)[:\s]+['"]?([^'".;]+)['"]?/i);
    if (mottoMatch && mottoMatch[1]) {
      const extracted = mottoMatch[1].trim();
      return {
        latinOrNative: extracted,
        translationDe: `Gegenstand der Blasonierung von ${house.name}`,
        sourceType: 'extracted'
      };
    }
  }

  // 2. Check historical lookup by house name key
  const nameLower = house.name.toLowerCase();
  for (const [key, motto] of Object.entries(HISTORICAL_MOTTOS)) {
    if (nameLower.includes(key)) {
      return motto;
    }
  }

  // 3. Fallback: Deterministic selection from traditional heraldic mottos based on house ID string hash
  let hash = 0;
  for (let i = 0; i < house.id.length; i++) {
    hash = (hash << 5) - hash + house.id.charCodeAt(i);
    hash |= 0;
  }
  const index = Math.abs(hash) % TRADITIONAL_MOTTOS.length;
  return TRADITIONAL_MOTTOS[index];
}
