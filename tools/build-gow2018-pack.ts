/**
 * Genera games/1593500.json (God of War, 2018).
 *
 * La tabla va por nombre en inglés y se cruza con la lista de Steam. Los 14
 * logros ocultos traen descripción porque Steam no la manda hasta
 * desbloquearlos. Los textos están escritos de cero a partir de guías de la
 * comunidad.
 */
import { writeFileSync } from 'node:fs';
import lista from '../server/steam/fixtures/achievement-list-1593500.json' with { type: 'json' };
import type { AchievementType, GuidePack } from '../shared/guide';
import { parseGuidePack } from '../shared/guide';

const APPID = 1593500;

interface Fila {
  en: string;
  type: AchievementType;
  how: string;
  warning?: string;
  description?: string;
}

const CIFRAS =
  'Muspelheim y Niflheim se abren con las 8 cifras de idioma de los cofres morados con cara, así que esto va después de «Trilingüe».';

const FILAS: Fila[] = [
  {
    en: 'Father and Son',
    type: 'cualquier-momento',
    how: 'Consigue los otros 36 logros. No hay nada perdible: todo se puede terminar después de los créditos, en exploración libre.',
  },
  {
    en: 'The Journey Begins',
    type: 'historia',
    how: 'Historia: sale en la apertura, tras la pelea contra el Extraño.',
    description: 'Defender tu hogar del Extraño.',
  },
  {
    en: 'A New Friend',
    type: 'historia',
    how: 'Historia: atraviesa el bosque de la Bruja.',
    description: 'Sobrevivir al bosque de la Bruja.',
  },
  {
    en: 'Feels Like Home',
    type: 'historia',
    how: 'Historia: termina el primer viaje a Alfheim.',
    description: 'Permitir que los elfos de luz vuelvan a casa.',
  },
  {
    en: 'Dragon Slayer',
    type: 'historia',
    how: 'Historia: jefe en la subida a la montaña.',
    description: 'Vencer al dragón de la montaña.',
  },
  {
    en: 'Troubling Consequences',
    type: 'historia',
    how: 'Historia: jefe doble.',
    description: 'Vencer a Magni y a Modi.',
  },
  {
    en: 'Hello, Old Friend',
    type: 'historia',
    how: 'Historia: avanza sola en la segunda mitad.',
    description: 'Recuperar las Espadas del Caos.',
  },
  {
    en: 'Promise Fulfilled',
    type: 'historia',
    how: 'Historia: avanza sola después de recuperar las Espadas del Caos.',
    description: 'Curar a Atreus.',
  },
  {
    en: 'Round 2',
    type: 'historia',
    how: 'Historia: avanza sola después de curar a Atreus.',
    description: 'Rescatar a Atreus.',
  },
  {
    en: 'Past Haunts',
    type: 'historia',
    how: 'Historia: escapa de Helheim.',
    description: 'Salir de Helheim en el barco.',
  },
  {
    en: 'Twilight Beckons',
    type: 'historia',
    how: 'Historia: jefe final.',
    description: 'Vencer a Baldur.',
  },
  {
    en: 'Last Wish',
    type: 'historia',
    how: 'Historia: final del juego.',
    description: 'Esparcir las cenizas.',
  },
  {
    en: 'Beneath the Surface',
    type: 'cualquier-momento',
    how: 'Completa todo lo del Lago de los Nueve: misiones, cofres y coleccionables. Sale de paso al ir por los demás logros de coleccionables.',
    description: 'Explorar todo lo que ofrece el Lago de los Nueve.',
  },
  {
    en: 'Death Happened Here',
    type: 'cualquier-momento',
    how: 'Explora Veithurgard por completo: el castillo y sus profundidades (con el trol), el lago y la isla opcional. Se abre con una de las tareas de los enanos.',
    description: 'Explorar Veithurgard por completo.',
  },
  {
    en: 'Trilingual',
    type: 'cualquier-momento',
    how: 'Abre los 8 cofres morados con cara para juntar las cifras de idioma de Muspelheim y Niflheim.',
  },
  {
    en: 'Dwarven Ingenuity',
    type: 'cualquier-momento',
    how: 'Mejora cualquier pieza de armadura en la tienda de Brok o Sindri.',
  },
  {
    en: 'Nice Moves',
    type: 'cualquier-momento',
    how: 'Consigue una gema de ataque rúnico. Salen de los cofres legendarios dorados.',
  },
  {
    en: 'Iðunn’s Orchard',
    type: 'cualquier-momento',
    how: 'Junta 9 manzanas de Iðunn de los cofres de las Nornas (los de tres sellos rúnicos) para llenar la barra de salud.',
  },
  {
    en: 'Quick Tempered',
    type: 'cualquier-momento',
    how: 'Junta 9 cuernos de Mímir de los cofres de las Nornas para llenar la barra de ira.',
  },
  {
    en: 'Best Dressed',
    type: 'cualquier-momento',
    how: 'Fabrica cualquier vestimenta para Atreus en la tienda de Brok o Sindri.',
  },
  {
    en: 'Enchanted',
    type: 'cualquier-momento',
    how: 'Pon un encantamiento en cualquier pieza de armadura.',
  },
  {
    en: 'All Will Fall',
    type: 'cualquier-momento',
    how: 'Mata a 1000 enemigos en total. Lo que falte se completa rápido con las pruebas de Muspelheim o en Niflheim.',
  },
  {
    en: 'Dangerous Skies',
    type: 'cualquier-momento',
    how: 'Libera a los 3 dragones encadenados de Midgard. Cada uno está en una zona de los favores de los enanos.',
  },
  {
    en: 'Like Oil and Water',
    type: 'cualquier-momento',
    how: 'Completa todos los favores de Brok y Sindri. Los últimos se abren con las zonas del final.',
  },
  {
    en: 'Curator',
    type: 'cualquier-momento',
    how: 'Junta todos los hallazgos (artefactos) de cofres y cadáveres. Van por grupos de cada zona; el diario dice cuáles faltan.',
  },
  {
    en: 'Allfather Blinded',
    type: 'cualquier-momento',
    how: 'Destruye los 51 cuervos de Odín (los verdes brillantes) tirándoles el hacha. Los de Helheim necesitan que Atreus active un cristal rojo.',
    warning: 'El de la cámara oculta de Wildwoods solo se puede alcanzar después de la historia.',
  },
  {
    en: 'The Best Moves',
    type: 'cualquier-momento',
    how: 'Mejora un ataque rúnico hasta el máximo en la tienda de los enanos.',
  },
  {
    en: 'Worthy',
    type: 'cualquier-momento',
    how: 'Lleva el hacha Leviatán al nivel 6. La última pieza sale de un cofre de Niflheim.',
    warning: CIFRAS,
  },
  {
    en: 'Why Fight It?',
    type: 'cualquier-momento',
    how: 'Completa las pruebas de Muspelheim, vence a la valquiria de la cima y canjea la recompensa con los enanos para la última mejora.',
    warning: CIFRAS,
    description: 'Mejorar las Espadas del Caos por completo.',
  },
  {
    en: 'Path of the Zealot',
    type: 'cualquier-momento',
    how: 'Vence a los Viajeros (minijefes errantes de Midgard) hasta tener los materiales de su armadura completa.',
  },
  {
    en: 'Primordial',
    type: 'cualquier-momento',
    how: 'Vence a los Antiguos (los gólems de piedra) hasta tener los materiales de su armadura completa.',
  },
  {
    en: 'Unfinished Business',
    type: 'cualquier-momento',
    how: 'Completa los favores de los espíritus extraviados del Lago de los Nueve.',
  },
  {
    en: 'Treasure Hunter',
    type: 'cualquier-momento',
    how: 'Encuentra los 12 mapas del tesoro y desentierra cada punto. Algunos necesitan zonas de los favores de los enanos o el Bifröst.',
  },
  {
    en: 'The Truth',
    type: 'cualquier-momento',
    how: 'Lee los 11 santuarios de los Jötnar. El 8 está escondido en el templo de Týr y el 11 en Muspelheim.',
    warning: 'El santuario 11 necesita Muspelheim, que se abre con las cifras de «Trilingüe».',
  },
  {
    en: 'Fire and Brimstone',
    type: 'cualquier-momento',
    how: 'Supera todas las pruebas de Muspelheim. Las difíciles conviene dejarlas para después de la historia, con mejor equipo.',
    warning: CIFRAS,
  },
  {
    en: 'Darkness and Fog',
    type: 'cualquier-momento',
    how: 'Junta ecos de niebla en el laberinto de Niflheim y abre todos los cofres de la cámara central del taller.',
    warning: 'Si mueres en Niflheim pierdes los ecos de niebla que llevas encima. ' + CIFRAS,
  },
  {
    en: 'Chooser of the Slain',
    type: 'cualquier-momento',
    how:
      'Vence a las 8 valquirias (seis en las cámaras ocultas de Odín por Midgard, una en Muspelheim y una en Niflheim). Con sus ocho yelmos en ' +
      'el Consejo de las Valquirias aparece la Reina, la novena. Es el logro más difícil.',
    warning: 'Las cámaras ocultas se abren con el cincel que da la historia; después de los créditos todas las valquirias quedan en el mapa.',
  },
];

const clave = (nombre: string) => nombre.replace(/[’']/g, "'").trim().toLowerCase();
const steam = lista.achievements;
if (FILAS.length !== steam.length) {
  throw new Error(`La tabla tiene ${FILAS.length} filas y Steam devuelve ${steam.length} logros.`);
}
const porNombre = new Map(steam.map((logro) => [clave(logro.english), logro]));

const entries: GuidePack['achievements'] = {};
for (const fila of FILAS) {
  const logro = porNombre.get(clave(fila.en));
  if (!logro) throw new Error(`Steam no tiene un logro llamado "${fila.en}".`);
  if (entries[logro.apiName]) throw new Error(`"${fila.en}" aparece dos veces.`);
  if (logro.hidden !== (fila.description !== undefined)) {
    throw new Error(`"${fila.en}" ${logro.hidden ? 'es oculto y no trae' : 'no es oculto y trae'} descripción.`);
  }
  entries[logro.apiName] = {
    type: fila.type,
    ...(fila.description === undefined ? {} : { description: fila.description }),
    how: fila.how,
    ...(fila.warning === undefined ? {} : { warning: fila.warning }),
  };
}

const pack: GuidePack = {
  schemaVersion: 1,
  appid: APPID,
  game: 'God of War',
  locale: 'es',
  updatedAt: '2026-11-26',
  source: {
    name: 'Requisitos de guías de la comunidad (Gameranx y PowerPyx), reescritos; nombres y porcentajes, de Steam',
    url: `https://steamcommunity.com/stats/${APPID}/achievements/`,
  },
  note:
    'Los 37 logros están clasificados, incluidos los 14 ocultos, que traen su descripción porque Steam no la manda hasta ' +
    'desbloquearlos. No hay logros perdibles: después de los créditos se puede volver a todo y la dificultad no importa.',
  chapters: [],
  achievements: entries,
  pointsOfNoReturn: [],
};

parseGuidePack(pack);
writeFileSync(`games/${APPID}.json`, `${JSON.stringify(pack, null, 2)}\n`);

const cuenta = (tipo: AchievementType) => Object.values(entries).filter((entry) => entry.type === tipo).length;
console.log(`games/${APPID}.json escrito: ${Object.keys(entries).length} logros.`);
console.log(`  historia ${cuenta('historia')} | cualquier-momento ${cuenta('cualquier-momento')} | sin clasificar ${cuenta('sin-clasificar')}`);
