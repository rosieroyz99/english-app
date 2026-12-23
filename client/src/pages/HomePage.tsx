import { Link } from "react-router";
import { useAuth } from "../auth/AuthContext";
import StagePicker from "./StagePicker";

export default function HomePage() {
  const { user, loading, logout } = useAuth();

  if (loading) return <p>Loading... · กำลังโหลด...</p>;

  if (!user) {
    return (
      <div className="flex flex-col items-center gap-4">
        <h1 className="text-4xl font-bold">Meowdee English 😻</h1>
        <Link to="/login" className="underline">Log in · เข้าสู่ระบบ</Link>
      </div>
    );
  }

  if (!user.startStage) return <StagePicker />;

  return (
    <div className="flex flex-col items-center gap-4">
      <h1 className="text-4xl font-bold">Hello, {user.name}! · สวัสดี 😻</h1>
      <button onClick={logout} className="underline">Log out · ออกจากระบบ</button>
    </div>
  );
}