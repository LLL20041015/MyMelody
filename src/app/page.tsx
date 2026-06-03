import { getThoughts } from '@/lib/notion';

export const revalidate = 60;

export default async function Home() {
  const thoughts = await getThoughts();

  return (
    <main className="max-w-2xl mx-auto px-4 py-12">
      <h1 className="text-2xl font-semibold text-gray-900 mb-8">碎碎念</h1>
      <div className="space-y-6">
        {thoughts.map((thought) => (
          <article
            key={thought.id}
            className="border border-gray-100 rounded-xl p-5 bg-white shadow-sm"
          >
            <p className="text-gray-800 text-base leading-relaxed whitespace-pre-wrap">
              {thought.content}
            </p>
            <div className="mt-3 flex items-center gap-3">
              <time className="text-sm text-gray-400">{thought.date}</time>
              {thought.tag && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">
                  {thought.tag}
                </span>
              )}
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
