export type ArchivePanelKind = 'standard' | 'profile' | 'ledger' | 'proof';

export interface AboutProfileFact {
  label: string;
  value: string;
  note: string;
  prompts: string[];
}

export interface AboutProfileLink {
  label: string;
  value: string;
  note: string;
}

export interface AboutProfile {
  name: string;
  nativeName: string;
  alias: string;
  statement: string;
  summary: string;
  identityRows: AboutProfileLink[];
  facts: AboutProfileFact[];
  evidence: AboutProfileLink[];
}

export interface ArchivePanel {
  kind: ArchivePanelKind;
  title: string;
  eyebrow: string;
  body: string;
  label?: string;
  value?: string;
  rows?: AboutProfileLink[];
  bullets?: string[];
}

const clamp = (value: number) => Math.min(Math.max(value, 0), 1);
const easeOut = (value: number) => 1 - Math.pow(1 - clamp(value), 3);

export interface PanelRevealState {
  opacity: number;
  y: number;
  scale: number;
  maskCut: number;
}

export function getPanelRevealState(focus: number): PanelRevealState {
  const reveal = easeOut((focus - 0.18) / 0.82);
  return {
    opacity: Number(reveal.toFixed(3)),
    y: Math.round((1 - reveal) * 44),
    scale: Number((0.97 + reveal * 0.03).toFixed(3)),
    maskCut: Math.round(reveal * 132),
  };
}

export function buildAboutPanels(profile: AboutProfile): ArchivePanel[] {
  return [
    {
      kind: 'profile',
      title: profile.name,
      eyebrow: 'Self index',
      body: profile.statement,
      rows: profile.identityRows,
    },
    ...profile.facts.map((fact) => ({
      kind: 'ledger' as const,
      title: fact.value,
      eyebrow: fact.label,
      body: fact.note,
      label: fact.label,
      value: fact.value,
      bullets: fact.prompts,
    })),
    {
      kind: 'proof',
      title: 'Where this connects',
      eyebrow: 'Evidence',
      body: profile.summary,
      rows: profile.evidence,
    },
  ];
}
