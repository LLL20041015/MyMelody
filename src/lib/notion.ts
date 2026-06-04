export interface Thought {
  id: string;
  content: string;
  date: string;
  tag: string | null;
}

export interface Milestone {
  id: string;
  title: string;
  date: string;
  description: string;
  tag: string | null;
  url: string | null;
}

// Minimal structural shape of the Notion properties we read. The API returns
// more, but structural typing only requires the fields the parsers touch.
interface NotionProperty {
  title?: { plain_text?: string }[];
  rich_text?: { plain_text?: string }[];
  date?: { start?: string } | null;
  select?: { name?: string } | null;
  url?: string | null;
}
interface NotionPage {
  id: string;
  properties: Record<string, NotionProperty>;
}

/**
 * Query a Notion database. Returns the raw page results, or `null` when the
 * request can't be made (missing credentials) or fails. Never throws, so a
 * missing/broken database degrades to an empty state instead of a 500.
 */
async function queryDatabase(
  databaseId: string | undefined,
  body: Record<string, unknown>
): Promise<NotionPage[] | null> {
  const token = process.env.NOTION_TOKEN;

  if (!token || !databaseId) {
    console.error(
      'Notion: missing NOTION_TOKEN or database id; returning empty result.'
    );
    return null;
  }

  try {
    const res = await fetch(
      `https://api.notion.com/v1/databases/${databaseId}/query`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Notion-Version': '2022-06-28',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      }
    );

    if (!res.ok) {
      const err = await res.text();
      console.error(`Notion API error ${res.status}: ${err}`);
      return null;
    }

    const data = (await res.json()) as { results?: NotionPage[] };
    return data.results ?? [];
  } catch (err) {
    console.error('Notion: request failed.', err);
    return null;
  }
}

// --- Property parsers: tolerate missing/oddly-shaped properties ---

function plainText(prop: NotionProperty | undefined): string {
  const rich = prop?.title ?? prop?.rich_text;
  if (!Array.isArray(rich)) return '';
  return rich.map((part) => part?.plain_text ?? '').join('');
}

function dateStart(prop: NotionProperty | undefined): string {
  return prop?.date?.start ?? '';
}

function selectName(prop: NotionProperty | undefined): string | null {
  return prop?.select?.name ?? null;
}

function urlValue(prop: NotionProperty | undefined): string | null {
  return prop?.url ?? null;
}

/** Format an ISO date into a quiet display form, e.g. `2024.03.15`. */
export function formatDate(iso: string): string {
  if (!iso) return '';
  const [datePart] = iso.split('T');
  return datePart.replace(/-/g, '.');
}

export async function getThoughts(): Promise<Thought[]> {
  const results = await queryDatabase(process.env.NOTION_DATABASE_ID, {
    sorts: [{ property: '时间', direction: 'descending' }],
    filter: { property: '时间', date: { is_not_empty: true } },
  });

  if (!results) return [];

  return results.map((page) => {
    const props = page.properties;
    return {
      id: page.id,
      content: plainText(props['内容']),
      date: dateStart(props['时间']),
      tag: selectName(props['标签']),
    };
  });
}

export async function getMilestones(): Promise<Milestone[]> {
  const results = await queryDatabase(process.env.NOTION_TIMELINE_DATABASE_ID, {
    sorts: [{ property: '时间', direction: 'descending' }],
    filter: { property: '时间', date: { is_not_empty: true } },
  });

  if (!results) return [];

  return results.map((page) => {
    const props = page.properties;
    return {
      id: page.id,
      title: plainText(props['标题']),
      date: dateStart(props['时间']),
      description: plainText(props['描述']),
      tag: selectName(props['标签']),
      url: urlValue(props['链接']),
    };
  });
}
