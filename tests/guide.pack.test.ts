import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseGuidePack, safeParseGuidePack } from '../shared/guide';
import schemaEs from '../server/steam/fixtures/schema-2358720-spanish.json' with { type: 'json' };

const packFiles = readdirSync('games').filter((name) => /^\d+\.json$/.test(name));

describe('paquetes de guía del repo', () => {
  it('hay al menos uno', () => {
    expect(packFiles.length).toBeGreaterThan(0);
  });

  it.each(packFiles)('%s cumple el esquema y el appid coincide con el nombre', (file) => {
    const raw: unknown = JSON.parse(readFileSync(`games/${file}`, 'utf8'));
    const result = safeParseGuidePack(raw);
    expect(result.success, JSON.stringify(result.error?.issues)).toBe(true);
    expect(`${result.data?.appid}.json`).toBe(file);
  });
});

describe('paquete de Black Myth: Wukong', () => {
  const pack = parseGuidePack(JSON.parse(readFileSync('games/2358720.json', 'utf8')));
  const steamApiNames = new Set(schemaEs.game.availableGameStats.achievements.map((a) => a.name));

  it('cubre exactamente los 81 logros que tiene el juego en Steam', () => {
    expect(Object.keys(pack.achievements)).toHaveLength(81);
    for (const apiName of Object.keys(pack.achievements)) {
      expect(steamApiNames.has(apiName), `${apiName} no existe en Steam`).toBe(true);
    }
  });

  it('declara el prólogo y los seis capítulos, en orden', () => {
    expect(pack.chapters.map((chapter) => chapter.order)).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });

  it('no deja ningún logro sin clasificar', () => {
    const tipos = Object.values(pack.achievements).map((entry) => entry.type);
    expect(tipos.filter((tipo) => tipo === 'sin-clasificar')).toHaveLength(0);
  });

  it('reparte los tipos como los reparte la guía de la comunidad', () => {
    const cuenta = (tipo: string) => Object.values(pack.achievements).filter((e) => e.type === tipo).length;
    // Los dos logros que la guía marca como PERDIBLE/NG+ quedan como perdibles:
    // es el aviso que cambia cómo juegas, y el NG+ se explica en el texto.
    expect({
      historia: cuenta('historia'),
      perdible: cuenta('perdible'),
      cualquier: cuenta('cualquier-momento'),
      ngMas: cuenta('ng+'),
    }).toEqual({ historia: 19, perdible: 11, cualquier: 45, ngMas: 6 });
  });

  it('todos los logros explican cómo conseguirlos', () => {
    for (const [apiName, entry] of Object.entries(pack.achievements)) {
      expect((entry.how ?? '').length, `${apiName} sin texto`).toBeGreaterThan(10);
    }
  });

  it('todo perdible avisa qué lo bloquea', () => {
    const perdibles = Object.entries(pack.achievements).filter(([, entry]) => entry.type === 'perdible');
    for (const [apiName, entry] of perdibles) {
      expect((entry.warning ?? '').length, `${apiName} es perdible y no avisa de nada`).toBeGreaterThan(10);
    }
  });

  it('declara los cinco puntos de no retorno y todos bloquean algo real', () => {
    expect(pack.pointsOfNoReturn).toHaveLength(5);
    const apiNames = new Set(Object.keys(pack.achievements));
    for (const point of pack.pointsOfNoReturn) {
      expect(point.locks.length).toBeGreaterThan(0);
      for (const apiName of point.locks) {
        expect(apiNames.has(apiName), `${point.id} bloquea ${apiName}, que no existe`).toBe(true);
        expect(pack.achievements[apiName]?.type, `${point.id} bloquea ${apiName}, que no es perdible`).toBe(
          'perdible',
        );
      }
    }
  });

  it('dice de dónde salen los datos', () => {
    expect(pack.source?.url).toContain('steamcommunity.com');
    expect(pack.source?.name).toMatch(/comunidad/i);
    expect(pack.note).toBeTruthy();
  });
});

describe('games/index.json', () => {
  it('lista los mismos paquetes que hay en disco', () => {
    const index = JSON.parse(readFileSync('games/index.json', 'utf8')) as {
      guides: { appid: number; total: number; classified: number }[];
    };
    expect(index.guides.map((guide) => `${guide.appid}.json`).sort()).toEqual([...packFiles].sort());
    expect(index.guides.find((guide) => guide.appid === 2358720)).toMatchObject({ total: 81, classified: 81 });
  });
});

type ListaSteam = { achievements: { apiName: string; hidden: boolean }[] };
const leerLista = (appid: number) =>
  JSON.parse(readFileSync(`server/steam/fixtures/achievement-list-${appid}.json`, 'utf8')) as ListaSteam;
const listas: Record<number, ListaSteam> = {
  1151640: leerLista(1151640),
  2561580: leerLista(2561580),
  1593500: leerLista(1593500),
};

describe.each([
  { appid: 1151640, total: 79, ocultos: 49 },
  { appid: 2561580, total: 79, ocultos: 49 },
  { appid: 1593500, total: 37, ocultos: 14 },
])('paquete $appid', ({ appid, total, ocultos }) => {
  const pack = parseGuidePack(JSON.parse(readFileSync(`games/${appid}.json`, 'utf8')));
  const steam = listas[appid]?.achievements ?? [];

  it(`cubre los ${total} logros de Steam, sin sobrantes ni sin clasificar`, () => {
    expect(steam).toHaveLength(total);
    expect(Object.keys(pack.achievements).sort()).toEqual(steam.map((a) => a.apiName).sort());
    expect(Object.values(pack.achievements).filter((e) => e.type === 'sin-clasificar')).toHaveLength(0);
  });

  it(`los ${ocultos} ocultos traen descripción y los visibles no`, () => {
    for (const logro of steam) {
      const tiene = (pack.achievements[logro.apiName]?.description ?? '') !== '';
      expect(tiene, logro.apiName).toBe(logro.hidden);
    }
    expect(steam.filter((a) => a.hidden)).toHaveLength(ocultos);
  });

  it('todos explican cómo conseguirlos y los perdibles avisan', () => {
    for (const [apiName, entry] of Object.entries(pack.achievements)) {
      expect((entry.how ?? '').length, apiName).toBeGreaterThan(10);
      if (entry.type === 'perdible') expect((entry.warning ?? '').length, apiName).toBeGreaterThan(10);
    }
  });
});

describe('las dos versiones de Horizon Zero Dawn', () => {
  it('dicen lo mismo de cada logro, aunque los apiName sean otros', () => {
    const vieja = parseGuidePack(JSON.parse(readFileSync('games/1151640.json', 'utf8')));
    const nueva = parseGuidePack(JSON.parse(readFileSync('games/2561580.json', 'utf8')));
    expect(Object.values(nueva.achievements)).toEqual(Object.values(vieja.achievements));
  });
});
