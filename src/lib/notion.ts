export interface Thought {
  id: string;
  content: string;
  date: string;
  tag: string | null;
}

export async function getThoughts(): Promise<Thought[]> {
  const res = await fetch(
    `https://api.notion.com/v1/databases/${process.env.NOTION_DATABASE_ID}/query`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.NOTION_TOKEN}`,
        'Notion-Version': '2022-06-28',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sorts: [{ property: '时间', direction: 'descending' }],
        filter: { property: '时间', date: { is_not_empty: true } },
      }),
    }
  );

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Notion API error ${res.status}: ${err}`);
  }

  const data = await res.json();

  return data.results.map((page: any) => {
    const props = page.properties;
    return {
      id: page.id,
      content: props['内容']?.title?.[0]?.plain_text ?? '',
      date: props['时间']?.date?.start ?? '',
      tag: props['标签']?.select?.name ?? null,
    };
  });
}
