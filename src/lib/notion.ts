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

// --- Mutations (write side; server-only, used by the ideas workbench) ---

export interface MutationResult {
  ok: boolean;
  id?: string;
  error?: string;
}

export interface ThoughtInput {
  content: string;
  // ISO `yyyy-mm-dd`.
  date: string;
  // A non-empty string sets 标签; an explicit empty string clears it; null leaves it.
  tag: string | null;
}

/**
 * Thin wrapper over the Notion REST API for non-query endpoints. Mirrors the
 * read path: pulls the token from the env, never throws, returns `null` when it
 * cannot make the request so callers can degrade to a calm error message.
 */
async function notionFetch(path: string, init: RequestInit): Promise<Response | null> {
  const token = process.env.NOTION_TOKEN;
  if (!token) {
    console.error('Notion: missing NOTION_TOKEN; skipping mutation.');
    return null;
  }
  try {
    return await fetch(`https://api.notion.com/v1/${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${token}`,
        'Notion-Version': '2022-06-28',
        'Content-Type': 'application/json',
        ...(init.headers ?? {}),
      },
    });
  } catch (err) {
    console.error('Notion: request failed.', err);
    return null;
  }
}

/**
 * Detect whether 内容 is a `title` or a `rich_text` property so writes match the
 * real schema instead of guessing. Falls back to `title` (the usual primary
 * column) when the schema can't be read.
 */
async function contentPropertyType(databaseId: string): Promise<'title' | 'rich_text'> {
  const res = await notionFetch(`databases/${databaseId}`, { method: 'GET' });
  if (!res || !res.ok) return 'title';
  try {
    const data = (await res.json()) as {
      properties?: Record<string, { type?: string }>;
    };
    return data.properties?.['内容']?.type === 'rich_text' ? 'rich_text' : 'title';
  } catch {
    return 'title';
  }
}

function richText(value: string) {
  return [{ type: 'text', text: { content: value } }];
}

function buildThoughtProperties(
  contentType: 'title' | 'rich_text',
  input: ThoughtInput
): Record<string, unknown> {
  const props: Record<string, unknown> = {
    内容:
      contentType === 'title'
        ? { title: richText(input.content) }
        : { rich_text: richText(input.content) },
  };
  if (input.date) props['时间'] = { date: { start: input.date } };
  const tag = input.tag?.trim();
  if (tag) props['标签'] = { select: { name: tag } };
  else if (input.tag === '') props['标签'] = { select: null };
  return props;
}

export async function createThought(input: ThoughtInput): Promise<MutationResult> {
  const databaseId = process.env.NOTION_DATABASE_ID;
  if (!databaseId) return { ok: false, error: 'missing-database' };
  const content = input.content.trim();
  if (!content) return { ok: false, error: 'empty-content' };

  const contentType = await contentPropertyType(databaseId);
  const res = await notionFetch('pages', {
    method: 'POST',
    body: JSON.stringify({
      parent: { database_id: databaseId },
      properties: buildThoughtProperties(contentType, { ...input, content }),
    }),
  });
  if (!res) return { ok: false, error: 'network' };
  if (!res.ok) {
    console.error(`Notion create error ${res.status}: ${await res.text()}`);
    return { ok: false, error: 'notion' };
  }
  const data = (await res.json()) as { id?: string };
  return { ok: true, id: data.id };
}

export async function updateThought(id: string, input: ThoughtInput): Promise<MutationResult> {
  const databaseId = process.env.NOTION_DATABASE_ID;
  if (!databaseId) return { ok: false, error: 'missing-database' };
  const content = input.content.trim();
  if (!content) return { ok: false, error: 'empty-content' };

  const contentType = await contentPropertyType(databaseId);
  const res = await notionFetch(`pages/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({
      properties: buildThoughtProperties(contentType, { ...input, content }),
    }),
  });
  if (!res) return { ok: false, error: 'network' };
  if (!res.ok) {
    console.error(`Notion update error ${res.status}: ${await res.text()}`);
    return { ok: false, error: 'notion' };
  }
  return { ok: true, id };
}

export async function archiveThought(id: string): Promise<MutationResult> {
  const res = await notionFetch(`pages/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ archived: true }),
  });
  if (!res) return { ok: false, error: 'network' };
  if (!res.ok) {
    console.error(`Notion archive error ${res.status}: ${await res.text()}`);
    return { ok: false, error: 'notion' };
  }
  return { ok: true, id };
}
