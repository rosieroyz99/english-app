import { Link } from "react-router";

export default function LoginPage() {
  return (
    <div className="flex flex-col items-center gap-4">
      <h1 className="text-3xl font-bold">เข้าสู่ระบบ</h1>
      <p>Log in</p>
      <Link to="/signup" className="underline">ยังไม่มีบัญชี? สมัครสมาชิก</Link>
    </div>
  );
}