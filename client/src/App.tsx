import { useEffect, useState } from "react";

type Health = { status: string };

export default function App() {
  const [health, setHealth] = useState<Health | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/health")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<Health>;
      })
      .then(setHealth)
      .catch((err: Error) => setError(err.message));
  }, []);

  return (
    <main className="min-h-screen bg-blush text-cocoa flex flex-col items-center justify-center gap-2">
      <h1 className="text-4xl font-bold">Meowdee English 😻</h1>
      {error && <p>Server error: {error}</p>}
      {!error && !health && <p>Checking server...</p>}
      {health && <p>Server status: {health.status}</p>}
    </main>
  );
}
