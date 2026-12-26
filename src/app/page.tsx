import Button from "@/components/ui/Button";
import { formatRelativeDate } from "@/lib/utils";

/** Date of the most recent maintenance pass on this project. */
const lastUpdated = new Date("2026-12-22T00:00:00Z");

export default function HomePage() {
  return (
    <section className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <h1 className="text-4xl font-bold text-gray-900 mb-4">Welcome to KiroWebSample</h1>
      <p className="text-lg text-gray-600 max-w-xl">
        A sample Next.js + TypeScript web application demonstrating modern React conventions,
        Tailwind CSS styling, and professional project structure.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-4 mt-8">
        <Button variant="primary">Get started</Button>
        <Button variant="secondary">Learn more</Button>
        <Button variant="ghost">Skip</Button>
      </div>
      <p className="mt-6 text-sm text-gray-500">
        Project last updated {formatRelativeDate(lastUpdated)}
      </p>
    </section>
  );
}
