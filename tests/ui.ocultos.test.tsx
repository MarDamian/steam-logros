// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { screen } from '@testing-library/dom';
import type { GuidedAchievement } from '../shared/guide';
import { AchievementRow } from '../src/components/AchievementRow';
import { I18nProvider } from '../src/i18n';

afterEach(() => cleanup());

const base: GuidedAchievement = {
  apiName: 'ACHIEVEMENT_11',
  displayName: 'Último deseo',
  description: '',
  hidden: true,
  icon: '',
  iconGray: '',
  globalPercent: 46.7,
  unlocked: false,
  unlockTime: 0,
  guide: null,
  chapter: null,
  type: 'sin-clasificar',
};

function fila(achievement: GuidedAchievement) {
  render(
    <I18nProvider>
      <ul>
        <AchievementRow
          achievement={achievement}
          hasGuide
          note={{ note: '', done: false, updatedAt: 0 }}
          onNoteChange={() => {}}
          onToggleDone={() => {}}
        />
      </ul>
    </I18nProvider>,
  );
}

describe('logros ocultos', () => {
  it('sin guía, avisa que Steam esconde la descripción', () => {
    fila(base);
    expect(screen.getByText(/Steam esconde la descripción/)).toBeTruthy();
  });

  it('con guía, muestra la descripción de la guía y dice de dónde sale', () => {
    fila({ ...base, type: 'historia', guide: { type: 'historia', description: 'Esparcir las cenizas.', how: 'Historia: final del juego.' } });
    expect(screen.getByText('Esparcir las cenizas.')).toBeTruthy();
    expect(screen.getByText(/la descripción sale de la guía/)).toBeTruthy();
    expect(screen.queryByText(/Steam esconde la descripción/)).toBeNull();
  });

  it('si Steam manda la descripción, manda Steam', () => {
    fila({ ...base, description: 'Texto de Steam.', guide: { type: 'historia', description: 'Texto de la guía.' } });
    expect(screen.getByText('Texto de Steam.')).toBeTruthy();
    expect(screen.queryByText('Texto de la guía.')).toBeNull();
  });
});
