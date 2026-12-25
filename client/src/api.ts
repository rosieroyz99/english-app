export type Stage = "beginner" | "intermediate" | "advanced";
export type User = { id: string; name: string; email: string; startStage: Stage | null };

export type LevelSummary = {
  key: string; stage: Stage; order: number; titleEn: string; titleTh: string; itemCount: number;
};
export type Item = {
  key: string; kind: "word" | "phrase" | "sentence"; english: string; thai: string; emoji?: string; image?: string;
};
export type LevelDetail = { key: string; stage: Stage; titleEn: string; titleTh: string; items: Item[] };

export type ProgressEntry = {
  levelKey: string; timesCompleted: number; bestMistakes: number; lastCompletedAt: string;
};

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });
  if (res.status === 204) return undefined as T;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.error ?? `HTTP ${res.status}`);
  return data as T;
}

type AuthResponse = { user: User };

export const api = {
  me: () => request<AuthResponse>("/auth/me"),
  register: (body: { name: string; email: string; password: string }) =>
    request<AuthResponse>("/auth/register", { method: "POST", body: JSON.stringify(body) }),
  login: (body: { email: string; password: string }) =>
    request<AuthResponse>("/auth/login", { method: "POST", body: JSON.stringify(body) }),
  logout: () => request<void>("/auth/logout", { method: "POST" }),
  updateMe: (body: { startStage: Stage }) =>
    request<AuthResponse>("/auth/me", { method: "PATCH", body: JSON.stringify(body) }),
  forgotPassword: (email: string) =>
    request<{ message: string }>("/auth/forgot-password", { method: "POST", body: JSON.stringify({ email }) }),
  resetPassword: (token: string, password: string) =>
    request<AuthResponse>("/auth/reset-password", { method: "POST", body: JSON.stringify({ token, password }) }),
  levels: () => request<{ levels: LevelSummary[] }>("/levels"),
  level: (key: string) => request<{ level: LevelDetail }>(`/levels/${encodeURIComponent(key)}`),
  progress: () => request<{ progress: ProgressEntry[] }>("/progress"),
  completeLevel: (levelKey: string, mistakes: number) =>
    request<{ progress: ProgressEntry }>("/progress", {
      method: "POST",
      body: JSON.stringify({ levelKey, mistakes }),
    }),
};