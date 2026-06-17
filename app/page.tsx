import { ProjectGrid } from "@/components/project-grid";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6 flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Suas ideias
        </h1>
        <p className="text-muted-foreground">
          Registre, acompanhe e toque seus side projects do começo ao fim.
        </p>
      </div>
      <ProjectGrid />
    </main>
  );
}
