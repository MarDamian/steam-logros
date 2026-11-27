/**
 * Genera games/1151640.json (Horizon Zero Dawn Complete Edition) y
 * games/2561580.json (Horizon Zero Dawn Remastered).
 *
 * Las dos versiones tienen los mismos 79 logros (juego base, The Frozen Wilds
 * y Nueva partida+) en el mismo orden, pero con apiName distintos. Por eso la
 * tabla va por nombre en inglés y se cruza con la lista de cada versión: si
 * algún nombre deja de coincidir, el generador falla.
 *
 * Los nombres, iconos y porcentajes salen de Steam. La clasificación, el cómo
 * conseguirlo y la descripción de los 49 ocultos (que Steam no manda hasta
 * desbloquearlos) son dato de comunidad, con los textos escritos de cero.
 */
import { writeFileSync } from 'node:fs';
import complete from '../server/steam/fixtures/achievement-list-1151640.json' with { type: 'json' };
import remastered from '../server/steam/fixtures/achievement-list-2561580.json' with { type: 'json' };
import type { AchievementType, GuidePack } from '../shared/guide';
import { parseGuidePack } from '../shared/guide';

interface Fila {
  /** Nombre en inglés, tal como lo devuelve Steam. Es la llave del cruce. */
  en: string;
  type: AchievementType;
  chapter?: string;
  how: string;
  warning?: string;
  pointOfNoReturn?: string;
  /** Solo para los ocultos: qué pide el logro. */
  description?: string;
}

const BASE = 'juego-base';
const FW = 'frozen-wilds';
const NG = 'nueva-partida-plus';

const ALIADOS = 'mision-final';

const FILAS: Fila[] = [
  {
    en: 'All achievements obtained',
    type: 'ng+',
    how: 'Consigue los otros 78 logros, incluidos los de The Frozen Wilds y los dos de Nueva partida+.',
    warning:
      'Depende de «Todos los aliados se han unido», que hay que cerrar antes de la misión final, y de terminar una Nueva partida+ en Ultradifícil.',
  },
  {
    en: 'Stealth killed 10 machines',
    type: 'cualquier-momento',
    how: 'Aprende Golpe silencioso (rama Acechador) y mata a 10 máquinas sin que te detecten. Los Vigías del principio sirven.',
  },
  {
    en: '3 Strikes From Above',
    type: 'cualquier-momento',
    how: 'Aprende Golpe desde el cielo (rama Acechador, después de Golpe silencioso) y mata a 3 enemigos saltándoles desde arriba.',
  },
  {
    en: 'Tore off 10 components',
    type: 'cualquier-momento',
    how: 'Arranca 10 componentes de máquinas en combate. Las flechas desgarradoras lo hacen rápido.',
  },
  {
    en: '10 Vulnerable machine kills',
    type: 'cualquier-momento',
    how: 'Mata a 10 máquinas débiles al fuego mientras arden, o débiles al hielo mientras están congeladas.',
  },
  {
    en: 'Tore off 5 heavy weapons',
    type: 'cualquier-momento',
    how: 'Arranca 5 armas pesadas (lanzadiscos, cañones, lanzallamas…). Los Atronadores y los Devastadores las llevan.',
  },
  {
    en: '7 types of machine overridden',
    type: 'cualquier-momento',
    how: 'Completa calderos para desbloquear sabotajes nuevos y sabotea 7 tipos distintos de máquina.',
    description: 'Desbloquear y usar los sabotajes de 7 tipos de máquina distintos.',
  },
  {
    en: 'Headshot 30 human enemies',
    type: 'cualquier-momento',
    how: 'Mata a 30 humanos de un disparo a la cabeza. Los campamentos bandidos son el mejor lugar.',
  },
  {
    en: 'Downed 23 Grazer dummies',
    type: 'cualquier-momento',
    how:
      'Tira los 23 muñecos de Pastador de la región Nora: 7 en la casa de Rost, 2 en cada asentamiento y campamento Nora grande ' +
      '(Vigía de la Madre, Cuna de la Madre, Corazón de la Madre, Ascenso de la Madre, coto de caza Nora, Corona de la Madre, ' +
      'Reunión de Cazadores) y 1 en Devil’s Thirst y en Two Teeth.',
  },
  {
    en: 'First Modification',
    type: 'cualquier-momento',
    how: 'Pon cualquier bobina en un arma o cualquier tejido en un atuendo desde el menú de fabricación.',
  },
  {
    en: 'All Acquisition machines killed',
    type: 'cualquier-momento',
    how: 'Mata al menos una máquina de cada tipo de la clase Adquisición. El cuaderno muestra la clase de cada máquina.',
    description: 'Matar al menos una máquina de cada tipo de la clase Adquisición.',
  },
  {
    en: 'All Recon machines killed',
    type: 'cualquier-momento',
    how: 'Mata al menos una máquina de cada tipo de la clase Reconocimiento.',
    description: 'Matar al menos una máquina de cada tipo de la clase Reconocimiento.',
  },
  {
    en: 'All Combat machines killed',
    type: 'cualquier-momento',
    how: 'Mata al menos una máquina de cada tipo de la clase Combate. Las más duras (Atronador, Garras Abrasadoras, Diente Serrado) suelen ser las que faltan.',
    description: 'Matar al menos una máquina de cada tipo de la clase Combate.',
  },
  {
    en: 'All Transport machines killed',
    type: 'cualquier-momento',
    how: 'Mata al menos una máquina de cada tipo de la clase Transporte.',
    description: 'Matar al menos una máquina de cada tipo de la clase Transporte.',
  },
  { en: 'Reached level 10', type: 'cualquier-momento', how: 'Llega al nivel 10. Sale solo jugando.' },
  { en: 'Reached level 25', type: 'cualquier-momento', how: 'Llega al nivel 25.' },
  { en: 'Reached level 40', type: 'cualquier-momento', how: 'Llega al nivel 40.' },
  { en: 'Reached level 50', type: 'cualquier-momento', how: 'Llega al nivel 50, el tope del juego base. Haciendo las misiones secundarias llega sin farmear.' },
  {
    en: 'All Skills learned',
    type: 'cualquier-momento',
    how: 'Aprende las 36 habilidades del juego base (Acechador, Valiente y Recolector). Los puntos salen de los niveles y de algunas misiones.',
  },
  {
    en: 'First Tallneck Overridden',
    type: 'historia',
    chapter: BASE,
    how: 'Trepa el primer Cuellilargo y accede a sus datos. La historia te lleva a uno.',
    description: 'Trepar un Cuellilargo y acceder a su información.',
  },
  {
    en: 'First Bandit Camp cleared',
    type: 'cualquier-momento',
    how: 'Recupera cualquier campamento bandido.',
    description: 'Recuperar un asentamiento de manos de un clan bandido.',
  },
  {
    en: 'First Core Overridden',
    type: 'historia',
    chapter: BASE,
    how: 'Llega al núcleo de un caldero y sabotéalo. El primero (Sigma) lo pide la historia.',
    description: 'Llegar al núcleo de un caldero y acceder a su información.',
  },
  {
    en: 'All Suns at one Ground',
    type: 'cualquier-momento',
    how: 'Saca al menos medio sol en las tres pruebas de un mismo coto de caza.',
    description: 'Conseguir al menos la marca de medio sol en las tres pruebas de un coto de caza.',
  },
  {
    en: 'Blazing Suns at one Ground',
    type: 'cualquier-momento',
    how: 'Saca sol abrasador en las tres pruebas de un mismo coto de caza.',
    description: 'Conseguir la marca de sol abrasador en las tres pruebas de un coto de caza.',
  },
  {
    en: 'First Corrupted Zone cleared',
    type: 'cualquier-momento',
    how: 'Mata todas las máquinas corrompidas de una zona corrompida.',
    description: 'Matar a todas las máquinas corrompidas de una zona corrompida.',
  },
  {
    en: 'All Tallnecks Overridden',
    type: 'cualquier-momento',
    how: 'Trepa los 5 Cuellilargos del juego base. Los más lejanos tienen enemigos de nivel alto alrededor.',
    description: 'Trepar todos los Cuellilargos y acceder a su información.',
  },
  {
    en: 'Cleared all the Bandit Camps',
    type: 'cualquier-momento',
    how: 'Recupera los 6 campamentos bandidos del juego base.',
    description: 'Recuperar todos los asentamientos de manos de los clanes bandidos.',
  },
  {
    en: 'All Cores Overridden',
    type: 'cualquier-momento',
    how: 'Completa los 4 calderos: Sigma, Rho, Zeta y Xi.',
    description: 'Llegar al núcleo de todos los calderos y acceder a su información.',
  },
  {
    en: 'All Suns at all Grounds',
    type: 'cualquier-momento',
    how: 'Saca al menos medio sol en las 15 pruebas de los 5 cotos de caza.',
    description: 'Conseguir al menos la marca de medio sol en todas las pruebas de todos los cotos de caza.',
  },
  {
    en: 'Blazing Suns at all Grounds',
    type: 'cualquier-momento',
    how: 'Saca sol abrasador en las 15 pruebas de los 5 cotos de caza. La prueba de control del Devastador necesita su sabotaje, que sale del caldero Rho.',
    description: 'Conseguir la marca de sol abrasador en todas las pruebas de todos los cotos de caza.',
  },
  {
    en: 'All Corrupted Zones cleared',
    type: 'cualquier-momento',
    how: 'Limpia las 11 zonas corrompidas del mapa.',
    description: 'Matar a todas las máquinas corrompidas de todas las zonas corrompidas.',
  },
  {
    en: 'All machines catalogued',
    type: 'cualquier-momento',
    how: 'Escanea con el Foco los 26 tipos de máquina del juego base.',
    description: 'Encontrar y escanear con el Foco todos los tipos de máquina.',
  },
  {
    en: 'First Vantage found',
    type: 'cualquier-momento',
    how: 'Encuentra y activa cualquier observatorio.',
    description: 'Encontrar un observatorio y acceder a sus datos.',
  },
  {
    en: 'First Metal Flower found',
    type: 'cualquier-momento',
    how: 'Encuentra cualquier flor de metal.',
    description: 'Descubrir una extraña flor de metal.',
  },
  {
    en: 'First Banuk Figure found',
    type: 'cualquier-momento',
    how: 'Encuentra cualquier figura Banuk.',
    description: 'Encontrar una figura de madera que dejó un viajero Banuk.',
  },
  {
    en: 'First Ancient Vessel found',
    type: 'cualquier-momento',
    how: 'Encuentra cualquier vasija antigua.',
    description: 'Encontrar una vasija que usaban los Antiguos.',
  },
  {
    en: 'All Vantages found',
    type: 'cualquier-momento',
    how: 'Encuentra los 12 observatorios. Los mercaderes venden un mapa que los marca.',
    description: 'Encontrar y acceder a todos los observatorios.',
  },
  {
    en: 'All Metal Flowers found',
    type: 'cualquier-momento',
    how: 'Encuentra las 30 flores de metal. Los mercaderes venden un mapa que las marca.',
    description: 'Encontrar todas las flores de metal.',
  },
  {
    en: 'All Banuk Figures found',
    type: 'cualquier-momento',
    how: 'Encuentra las 6 figuras Banuk de Arnak. Los mercaderes venden un mapa que las marca.',
    description: 'Encontrar todas las figuras de Arnak.',
  },
  {
    en: 'All Ancient Vessels found',
    type: 'cualquier-momento',
    how: 'Encuentra las 12 vasijas antiguas. Los mercaderes venden un mapa que las marca.',
    description: 'Encontrar todas las vasijas antiguas.',
  },
  {
    en: 'Got the Shield-Weaver outfit',
    type: 'cualquier-momento',
    how:
      'Junta las 5 células de energía y llévalas a la Armería Antigua. Están en las Ruinas del principio, en la Madre (un conducto de ventilación), ' +
      'en Maker’s End (piso 12), en el Grave-Hoard (piso 3, con los anillos) y en GAIA Prime (piso 3, cuarto escondido antes de bajar en rapel).',
    warning:
      'La de la Madre se agarra durante esa misión o antes de la misión final. Las otras cuatro se pueden buscar después en exploración libre.',
    description: 'Recuperar una tecnología antigua y ponerla en uso.',
  },
  {
    en: 'Followed Rost’s teachings',
    type: 'historia',
    chapter: BASE,
    how: 'Historia: sale en el prólogo, cazando con Rost.',
    description: 'Aprender a cazar y a pelear junto a Rost.',
  },
  {
    en: 'Defeated the Sawtooth',
    type: 'historia',
    chapter: BASE,
    how: 'Historia: vence al Diente Serrado que te encarga Rost antes de la Prueba.',
    description: 'Vencer al Diente Serrado que amenazaba a los Nora.',
  },
  {
    en: 'Triumphed in the Proving',
    type: 'historia',
    chapter: BASE,
    how: 'Historia: gana la Prueba.',
    description: 'Superar la adversidad y quedar en primer lugar en la Prueba.',
  },
  {
    en: 'Fought back the corruption',
    type: 'historia',
    chapter: BASE,
    how: 'Historia: destruye la corrupción dentro del valle Nora.',
    description: 'Destruir la corrupción dentro del valle de los Nora.',
  },
  {
    en: 'Learned of the ancient past',
    type: 'historia',
    chapter: BASE,
    how: 'Historia: misión de Maker’s End.',
    description: 'Conocer el pasado remoto en Maker’s End.',
  },
  {
    en: 'Crashed the Eclipse network',
    type: 'historia',
    chapter: BASE,
    how: 'Historia: infíltrate en el campamento de batalla de los Eclipse y tira su red.',
    description: 'Infiltrarse en el campamento de batalla de los Eclipse y tirar su red.',
  },
  {
    en: 'Discovered the truth',
    type: 'historia',
    chapter: BASE,
    how: 'Historia: descubre la verdad sobre Zero Dawn.',
    description: 'Descubrir la verdad de Zero Dawn.',
  },
  {
    en: 'Broke the siege of All-Mother',
    type: 'historia',
    chapter: BASE,
    how: 'Historia: rompe el asedio a la montaña de la Madre y entra.',
    warning: 'Agarra ahí la célula de energía del conducto de ventilación (para el atuendo de Tejeescudos).',
    description: 'Vencer a los invasores y entrar en la montaña sagrada.',
  },
  {
    en: 'Recovered a powerful weapon',
    type: 'historia',
    chapter: BASE,
    how: 'Historia: explora la Montaña Caída y recupera el arma.',
    description: 'Explorar la Montaña Caída y recuperar un arma poderosa.',
  },
  {
    en: 'All allies joined',
    type: 'perdible',
    chapter: BASE,
    how:
      'Que se sumen los 13 aliados a la defensa final. Antes de empezar «The Looming Shadow» termina estas secundarias (nombres en inglés): ' +
      'A Moment’s Peace, A Daughter’s Vengeance, Sun and Shadow, Honor the Fallen, Sunstone Rock, Traitor’s Bounty, Queen’s Gambit, ' +
      'Hunting for the Lodge, Hunter’s Blind, Deadliest Game y Redmaw. Después habla con todos en la Espira y duerme.',
    warning:
      'Hay que hacerlo antes de la misión final. Las decisiones de diálogo y matar o no a Nil no cuentan. Guarda una partida antes de la misión final por las dudas.',
    pointOfNoReturn: ALIADOS,
    description: 'Lograr, con lo que hizo Aloy, que todos los aliados opcionales se sumen a la defensa.',
  },
  {
    en: 'Ended the war machine threat',
    type: 'historia',
    chapter: BASE,
    how: 'Historia: termina la misión final.',
    description: 'Terminar con la amenaza de las antiguas máquinas de guerra.',
  },
  {
    en: 'Victorious with the War-Chief',
    type: 'historia',
    chapter: BASE,
    how: 'Historia: encuentra a la cacique de guerra Nora y vence a los asesinos en el Anillo de Metal.',
    description: 'Encontrar a la cacique de guerra Nora y vencer a los asesinos en el Anillo de Metal.',
  },
  {
    en: 'Saved Meridian from its foe',
    type: 'historia',
    chapter: BASE,
    how: 'Historia: investiga con Erend qué le pasó a Ersa y frena el complot contra Meridian.',
    description: 'Ayudar a Erend a averiguar qué le pasó a Ersa y frustrar un complot contra Meridian.',
  },
  {
    en: 'Aided the defectors',
    type: 'cualquier-momento',
    how: 'Secundarias: termina «Traitor’s Bounty» (aparece durante la historia) y después «Queen’s Gambit».',
    warning: 'Las dos cuentan para «Todos los aliados se han unido»: hazlas antes de la misión final.',
    description: 'Ayudar a escapar de los Carja Sombríos a Uthid y al rey niño Itamen.',
  },
  {
    en: 'Hunted Redmaw with Talanah',
    type: 'cualquier-momento',
    how: 'Secundarias del Refugio de Cazadores en orden: Hunting for the Lodge, Hunter’s Blind, Deadliest Game y Redmaw. Después habla con Talanah en el Refugio.',
    warning: 'Cuentan para «Todos los aliados se han unido»: hazlas antes de la misión final.',
    description: 'Subir de rango en el Refugio de Cazadores y ayudar a Talanah a vencer a Rojafauce.',
  },
  {
    en: 'New Game+ Completed',
    type: 'ng+',
    chapter: NG,
    how: 'Termina una Nueva partida+ en cualquier dificultad. Si la haces en Ultradifícil, salen este y el siguiente juntos.',
  },
  {
    en: 'Ultra Hard Completed',
    type: 'ng+',
    chapter: NG,
    how: 'Termina una Nueva partida+ en Ultradifícil. El atuendo de Tejeescudos pasa a la Nueva partida+ y ayuda mucho.',
    warning: 'Elige Ultradifícil al empezar la Nueva partida+ y no bajes la dificultad en toda la partida.',
  },
  {
    en: 'Took the Shaman’s Path',
    type: 'historia',
    chapter: FW,
    how: 'Historia de The Frozen Wilds: misión «The Shaman’s Path». Se recomienda llegar con nivel 30 o más.',
    description: 'Sobrevivir a la Senda del Chamán y encontrar el refugio de Ourea.',
  },
  {
    en: 'Won the Werak Challenge',
    type: 'historia',
    chapter: FW,
    how: 'Historia de The Frozen Wilds: misión «For the Werak».',
    description: 'Desafiar a Aratak en las Figuras de Escarcha y ganar.',
  },
  {
    en: 'Completed the Second Expedition',
    type: 'historia',
    chapter: FW,
    how: 'Historia de The Frozen Wilds: misión «Firebreak».',
    description: 'Asaltar con éxito Thunder’s Drum.',
  },
  {
    en: 'Conquered the Mountain',
    type: 'historia',
    chapter: FW,
    how: 'Historia de The Frozen Wilds: misión final, «The Forge of Winter».',
    description: 'Expulsar a la amenaza de dentro de la montaña.',
  },
  {
    en: 'Drained the Flood',
    type: 'cualquier-momento',
    chapter: FW,
    how: 'Secundaria «Waterlogged»: acéptala de Laulai y vacía toda el agua de Greycatch.',
    description: 'Vaciar por completo el agua que inundaba Greycatch.',
  },
  {
    en: 'Won Ikrie’s Challenge',
    type: 'cualquier-momento',
    chapter: FW,
    how:
      'Secundaria «Ikrie’s Challenge», que se abre al terminar «The Survivor». Encuentra a Ikrie en el coto de caza de Snowchants y queda primera: ' +
      'oleadas de máquinas con munición limitada. Se puede reintentar y bajar la dificultad.',
    description: 'Volver a encontrarse con Ikrie en el coto de caza de Snowchants y quedar primera en su desafío.',
  },
  {
    en: 'Fully Improved Weapons',
    type: 'cualquier-momento',
    chapter: FW,
    how:
      'Consigue las versiones mejoradas de las tres armas de Varga (en Longnotch) con sus recados «Geared Up»: Forjafuego (recuperando el campamento bandido ' +
      'de Stone Yield), Riel de hielo (con «For the Werak») y Lanzatormentas (con «The Shaman’s Path»). Cada mejora pide piezas de máquinas.',
    description: 'Conseguir de Varga las versiones mejoradas de tres armas.',
  },
  {
    en: 'All Quests completed',
    type: 'cualquier-momento',
    chapter: FW,
    how:
      'Termina todas las misiones y recados de The Frozen Wilds: la historia más A Secret Shared, Frontier Justice, los tres Geared Up, ' +
      'Ikrie’s Challenge, Out of the Forge, The Claws Beneath, The Hunters Three, The Survivor y Waterlogged.',
  },
  {
    en: 'All Activities completed',
    type: 'cualquier-momento',
    chapter: FW,
    how: 'En el Tajo: trepa su Cuellilargo, recupera su campamento bandido y completa las tres pruebas de su coto de caza.',
  },
  {
    en: 'First Spear Modification',
    type: 'cualquier-momento',
    chapter: FW,
    how: 'Ponle cualquier mejora a la lanza (la de The Frozen Wilds se mejora con piezas de máquina en los mercaderes del Tajo).',
  },
  {
    en: '5 Dismount Strikes',
    type: 'cualquier-momento',
    chapter: FW,
    how: 'Aprende Ataque al desmontar (rama Viajero) y mata a 5 enemigos bajándote de una montura. Funciona mejor con humanos y máquinas chicas.',
  },
  {
    en: '5 Machine Types Repaired',
    type: 'cualquier-momento',
    chapter: FW,
    how: 'Aprende Reparamáquinas o Reparamonturas (rama Viajero) y úsalo en 5 tipos distintos de máquina saboteada. Repetir la misma no suma.',
  },
  {
    en: 'Killed 15 Scorchers',
    type: 'cualquier-momento',
    chapter: FW,
    how: 'Mata a 15 Incineradores. Son débiles al hielo.',
  },
  {
    en: 'Killed 10 Frostclaws',
    type: 'cualquier-momento',
    chapter: FW,
    how: 'Mata a 10 Garraheladas. Son débiles al fuego.',
  },
  {
    en: 'Killed 6 Fireclaws',
    type: 'cualquier-momento',
    chapter: FW,
    how: 'Mata a 6 Garrardientes. Son débiles al hielo; las primeras salen con la historia de la expansión.',
  },
  {
    en: 'All Control Towers disabled',
    type: 'cualquier-momento',
    chapter: FW,
    how: 'Sabotea o destruye todas las torres de control del Tajo: son las que curan y protegen a las máquinas de alrededor.',
  },
  {
    en: 'All Pigments found',
    type: 'cualquier-momento',
    chapter: FW,
    how: 'Encuentra los 9 pigmentos del Tajo. Los mercaderes del Tajo venden un mapa.',
  },
  {
    en: 'All Animal Figurines found',
    type: 'cualquier-momento',
    chapter: FW,
    how: 'Encuentra las 6 figuras animales del Tajo. Los mercaderes del Tajo venden un mapa.',
  },
  {
    en: 'First Bluegleam Trade',
    type: 'cualquier-momento',
    chapter: FW,
    how: 'Junta 12 brilloazul y cámbialos por un arma o atuendo especial en un mercader de la expansión.',
  },
  {
    en: 'All Frozen Wilds Skills',
    type: 'cualquier-momento',
    chapter: FW,
    how: 'Aprende las 8 habilidades nuevas de la rama Viajero.',
  },
  {
    en: 'Reached Level 60',
    type: 'cualquier-momento',
    chapter: FW,
    how: 'Llega al nivel 60: la expansión sube el tope de 50 a 60. Si falta poco, repetir pruebas de los cotos de caza da experiencia.',
  },
];

const POINTS_OF_NO_RETURN: GuidePack['pointsOfNoReturn'] = [
  {
    id: ALIADOS,
    chapter: BASE,
    title: 'Empezar la misión final («The Looming Shadow»)',
    description:
      'Los aliados de la defensa salen de once misiones secundarias. Termínalas, empieza la misión final, habla con todos en la Espira y duerme. ' +
      'Guarda una partida aparte antes de empezarla.',
    locks: ['All allies joined', 'All achievements obtained'],
  },
];

interface Version {
  appid: number;
  game: string;
  list: typeof complete;
}

const VERSIONS: Version[] = [
  { appid: 1151640, game: 'Horizon Zero Dawn Complete Edition', list: complete },
  { appid: 2561580, game: 'Horizon Zero Dawn Remastered', list: remastered },
];

/** Steam escribe los apóstrofos rectos o curvos según el juego. */
const clave = (nombre: string) => nombre.replace(/[’']/g, "'").trim().toLowerCase();

for (const version of VERSIONS) {
  const steam = version.list.achievements;
  if (FILAS.length !== steam.length) {
    throw new Error(`${version.game}: la tabla tiene ${FILAS.length} filas y Steam devuelve ${steam.length} logros.`);
  }

  const porNombre = new Map(steam.map((logro) => [clave(logro.english), logro]));
  const apiNameDe = (en: string) => {
    const logro = porNombre.get(clave(en));
    if (!logro) throw new Error(`${version.game}: Steam no tiene un logro llamado "${en}".`);
    return logro;
  };

  const entries: GuidePack['achievements'] = {};
  for (const fila of FILAS) {
    const logro = apiNameDe(fila.en);
    if (entries[logro.apiName]) throw new Error(`${version.game}: "${fila.en}" aparece dos veces.`);
    // La descripción es solo para lo que Steam oculta: si no, sería un texto que nadie ve.
    if (logro.hidden !== (fila.description !== undefined)) {
      throw new Error(`${version.game}: "${fila.en}" ${logro.hidden ? 'es oculto y no trae' : 'no es oculto y trae'} descripción.`);
    }
    entries[logro.apiName] = {
      type: fila.type,
      ...(fila.chapter === undefined ? {} : { chapter: fila.chapter }),
      ...(fila.description === undefined ? {} : { description: fila.description }),
      how: fila.how,
      ...(fila.warning === undefined ? {} : { warning: fila.warning }),
      ...(fila.pointOfNoReturn === undefined ? {} : { pointOfNoReturn: fila.pointOfNoReturn }),
    };
  }

  const pack: GuidePack = {
    schemaVersion: 1,
    appid: version.appid,
    game: version.game,
    locale: 'es',
    updatedAt: '2026-11-26',
    source: {
      name: 'Requisitos de guías de la comunidad (Fextralife y Gamepressure), reescritos; nombres y porcentajes, de Steam',
      url: `https://steamcommunity.com/stats/${version.appid}/achievements/`,
    },
    note:
      'Los 79 logros están clasificados, incluidos los 49 ocultos, que traen su descripción porque Steam no la manda hasta ' +
      'desbloquearlos. No hay nada perdible salvo los aliados de la misión final: el resto se puede hacer después de los créditos.',
    chapters: [
      { id: BASE, order: 1, name: 'Juego base' },
      { id: FW, order: 2, name: 'The Frozen Wilds', note: 'Se recomienda nivel 30 o más.' },
      { id: NG, order: 3, name: 'Nueva partida+' },
    ],
    achievements: entries,
    pointsOfNoReturn: POINTS_OF_NO_RETURN.map((point) => ({
      ...point,
      locks: point.locks.map((en) => apiNameDe(en).apiName),
    })),
  };

  parseGuidePack(pack);
  writeFileSync(`games/${version.appid}.json`, `${JSON.stringify(pack, null, 2)}\n`);

  const cuenta = (tipo: AchievementType) => Object.values(entries).filter((entry) => entry.type === tipo).length;
  const ocultos = Object.values(entries).filter((entry) => entry.description !== undefined).length;
  console.log(`games/${version.appid}.json escrito: ${version.game}, ${Object.keys(entries).length} logros, ${ocultos} ocultos con descripción.`);
  console.log(
    `  historia ${cuenta('historia')} | perdible ${cuenta('perdible')} | ` +
      `cualquier-momento ${cuenta('cualquier-momento')} | ng+ ${cuenta('ng+')} | sin clasificar ${cuenta('sin-clasificar')}`,
  );
}
