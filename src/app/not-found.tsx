import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-5 text-center">
      <div>
        <Logo />
        <h1 className="mt-8 text-4xl font-bold tracking-tight">Page not found</h1>
        <p className="mt-3 text-muted">The page you’re looking for doesn’t exist or has moved.</p>
        <Button href="/" variant="glass" className="mt-8">Back to home</Button>
      </div>
    </main>
  );
}
