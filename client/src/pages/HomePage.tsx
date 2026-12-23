import { Link } from "react-router";
import { useAuth } from "../auth/AuthContext";

export default function HomePage() {
  const { user, loading } = useAuth();

  if (loading) return <p>กำลังโหลด...</p>;

  if (!user) {
    return (
      <div className="flex flex-col items-center gap-4">
        <h1 className="text-4xl font-bold">Meowdee English 😻</h1>
        <Link to="/login" className="underline">เข้าสู่ระบบ</Link>
      </div>
    );
  }

  return <h1 className="text-4xl font-bold">สวัสดี, {user.name}! 😻</h1>;
}