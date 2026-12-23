import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { useAuth } from "../auth/AuthContext";
import { ApiError } from "../api";

const inputClass = "w-full rounded-lg border border-cocoa/30 bg-white px-3 py-2";

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const { resetPassword } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!token) {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <h1 className="text-3xl font-bold">This link is invalid<br />ลิงก์ไม่ถูกต้อง</h1>
        <Link to="/forgot-password" className="underline">Get a new link · ขอลิงก์ใหม่</Link>
      </div>
    );
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await resetPassword(token, password);
      navigate("/");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full max-w-sm flex-col gap-4">
      <h1 className="text-center text-3xl font-bold">New password<br />รหัสผ่านใหม่</h1>

      <label className="flex flex-col gap-1">
        New password · รหัสผ่านใหม่
        <input className={inputClass} type="password" value={password} onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password" minLength={8} required />
      </label>

      {error && <p role="alert" className="text-red-700">{error}</p>}

      <button type="submit" disabled={submitting}
        className="rounded-lg bg-cocoa py-2 font-bold text-blush disabled:opacity-50">
        {submitting ? "..." : "Set new password · ตั้งรหัสผ่านใหม่"}
      </button>

      <Link to="/forgot-password" className="text-center underline">Link expired? Get a new one · ขอลิงก์ใหม่</Link>
    </form>
  );
}