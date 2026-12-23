import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../auth/AuthContext";
import { ApiError } from "../api";

const inputClass = "w-full rounded-lg border border-cocoa/30 bg-white px-3 py-2";

export default function SignUpPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await register(name, email, password);
      navigate("/");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full max-w-sm flex-col gap-4">
      <h1 className="text-center text-3xl font-bold">Sign up · สมัครสมาชิก</h1>

      <label className="flex flex-col gap-1">
        Name · ชื่อ
        <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)}
          autoComplete="name" required />
      </label>

      <label className="flex flex-col gap-1">
        Email · อีเมล
        <input className={inputClass} type="email" value={email} onChange={(e) => setEmail(e.target.value)}
          autoComplete="email" required />
      </label>

      <label className="flex flex-col gap-1">
        Password · รหัสผ่าน
        <input className={inputClass} type="password" value={password} onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password" minLength={8} required />
      </label>

      {error && <p role="alert" className="text-red-700">{error}</p>}

      <button type="submit" disabled={submitting}
        className="rounded-lg bg-cocoa py-2 font-bold text-blush disabled:opacity-50">
        {submitting ? "..." : "Sign up · สมัครสมาชิก"}
      </button>

      <Link to="/login" className="text-center underline">Already have an account? Log in<br />มีบัญชีแล้ว? เข้าสู่ระบบ</Link>
    </form>
  );
}
