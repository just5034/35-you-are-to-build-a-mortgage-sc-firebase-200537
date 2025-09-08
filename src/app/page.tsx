import { MortgagePlanner } from "@/components/mortgage-planner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Home() {
  return (
    <main className="container mx-auto p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col items-center text-center mb-8">
        <h1 className="text-4xl font-bold tracking-tight text-primary sm:text-5xl">
          MortgageMind
        </h1>
        <p className="mt-2 text-lg text-muted-foreground max-w-2xl">
          Your personal dashboard for comparing mortgage scenarios. Calculate payments, save your options, and find the perfect loan for your new home.
        </p>
      </div>
      <MortgagePlanner />
    </main>
  );
}
