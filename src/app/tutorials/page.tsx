import Link from "next/link";

const lessons = [
  { id: "-SyETcbYFC4", part: "01", title: "Build the vehicle booking website", detail: "Start with the ride booking experience, live maps and driver verification." },
  { id: "hMQdreOTHJ0", part: "02", title: "Continue the booking flow", detail: "Follow the second part of the Next.js and MongoDB series." },
  { id: "buyWEYAe7Ck", part: "03", title: "Map tracking and video KYC", detail: "Explore the ride tracking and driver verification steps." },
  { id: "2t4ccCcxExU", part: "04", title: "Tracking and deployment", detail: "Finish the series with map tracking and deployment." },
];

export const metadata = {
  title: "Video walkthroughs | RYDEX",
  description: "Watch all four vehicle booking website tutorials in order.",
};

export default function TutorialsPage() {
  return (
    <div className="space-y-10 py-8 sm:py-12">
      <header className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-green-700">The complete series</p>
        <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">Build RYDEX, step by step.</h1>
        <p className="mt-4 text-base leading-7 text-gray-600">Watch all four tutorials in order. Each video opens here in its own player, with a direct link to YouTube if embedding is unavailable.</p>
        <Link href="/" className="mt-5 inline-block text-sm font-semibold underline underline-offset-4">← Back to RYDEX</Link>
      </header>
      <div className="grid gap-8 lg:grid-cols-2">
        {lessons.map((lesson) => (
          <section key={lesson.id} className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
            <div className="aspect-video bg-gray-950">
              <iframe
                className="h-full w-full"
                src={`https://www.youtube-nocookie.com/embed/${lesson.id}`}
                title={`Part ${lesson.part}: ${lesson.title}`}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
            <div className="p-5 sm:p-6">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-green-700">Part {lesson.part}</p>
              <h2 className="mt-2 text-xl font-bold tracking-tight">{lesson.title}</h2>
              <p className="mt-2 text-sm leading-6 text-gray-600">{lesson.detail}</p>
              <a href={`https://www.youtube.com/watch?v=${lesson.id}`} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm font-semibold underline underline-offset-4">Watch on YouTube ↗</a>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
