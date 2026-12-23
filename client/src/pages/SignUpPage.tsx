import { Link } from "react-router";

export default function SignUpPage() {
  return (
    <div className="flex flex-col items-center gap-4">
      <h1 className="text-3xl font-bold">สมัครสมาชิก</h1>
      <p>Sign up</p>
      <Link to="/login" className="underline">มีบัญชีแล้ว? เข้าสู่ระบบ</Link>
    </div>
  );
}