export default function AboutPage() {
  return (
    <section className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <h1 className="text-4xl font-bold text-gray-900 mb-4">About</h1>
      <p className="text-lg text-gray-600 max-w-xl">
        KiroWebSample is a small Next.js + TypeScript project used to practice modern React
        conventions, App Router routing, and Tailwind CSS styling.
      </p>
    </section>
  );
}
