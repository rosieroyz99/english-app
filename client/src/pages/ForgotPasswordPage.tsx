import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { api, ApiError } from "../api";

const inputClass = "w-full rounded-lg border border-cocoa/30 bg-white px-3 py-2";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await api.forgotPassword(email);
      setSent(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <div className="flex max-w-sm flex-col items-center gap-4 text-center">
        <h1 className="text-3xl font-bold">Check your email 📬</h1>
        <p>If that email has an account, we sent a link to reset your password.<br />
          ตรวจสอบอีเมลของคุณ</p>
        <Link to="/login" className="underline">Back to log in · กลับไปหน้าเข้าสู่ระบบ</Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full max-w-sm flex-col gap-4">
      <h1 className="text-center text-3xl font-bold">Forgot password?<br />ลืมรหัสผ่าน?</h1>

      <label className="flex flex-col gap-1">
        Email · อีเมล
        <input className={inputClass} type="email" value={email} onChange={(e) => setEmail(e.target.value)}
          autoComplete="email" required />
      </label>

      {error && <p role="alert" className="text-red-700">{error}</p>}

      <button type="submit" disabled={submitting}
        className="rounded-lg bg-cocoa py-2 font-bold text-blush disabled:opacity-50">
        {submitting ? "..." : "Send reset link · ส่งลิงก์"}
      </button>

      <Link to="/login" className="text-center underline">Back to log in · กลับไปหน้าเข้าสู่ระบบ</Link>
    </form>
  );
}