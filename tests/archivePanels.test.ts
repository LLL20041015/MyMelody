import assert from 'node:assert/strict';
import test from 'node:test';
import { buildAboutPanels, getPanelRevealState } from '../src/components/home/archivePanels.ts';
import { ABOUT_PROFILE } from '../src/components/home/storeContent.ts';

test('buildAboutPanels creates an identity-ledger about template', () => {
  const panels = buildAboutPanels(ABOUT_PROFILE);

  assert.equal(panels[0]?.kind, 'profile');
  assert.equal(panels[0]?.title, ABOUT_PROFILE.name);
  assert.equal(panels[0]?.eyebrow, 'Self index');

  const labels = panels
    .filter((panel) => panel.kind === 'ledger')
    .map((panel) => panel.label);

  assert.deepEqual(labels, ['Who', 'Major', 'School', 'Now', 'Focus']);
});

test('getPanelRevealState hides inactive panels before revealing them', () => {
  assert.deepEqual(getPanelRevealState(0), {
    opacity: 0,
    y: 44,
    scale: 0.97,
    maskCut: 0,
  });

  assert.deepEqual(getPanelRevealState(1), {
    opacity: 1,
    y: 0,
    scale: 1,
    maskCut: 132,
  });
});
