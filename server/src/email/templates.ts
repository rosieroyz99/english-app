function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

export function resetPasswordEmail(name: string, link: string) {
  const safeName = escapeHtml(name);
  return {
    subject: "Reset your Meowdee password · ตั้งรหัสผ่านใหม่",
    text:
      `Hi ${name},\n\nClick this link to set a new password. It expires in 1 hour:\n${link}\n\n` +
      `If you didn't ask for this, you can ignore this email.\n\n` +
      `สวัสดี ${name}\nคลิกลิงก์ด้านบนเพื่อตั้งรหัสผ่านใหม่ ลิงก์จะหมดอายุใน 1 ชั่วโมง\n` +
      `ถ้าคุณไม่ได้ขอ ไม่ต้องทำอะไร`,
    html:
      `<p>Hi ${safeName},</p>` +
      `<p><a href="${link}">Set a new password · ตั้งรหัสผ่านใหม่</a></p>` +
      `<p>This link expires in 1 hour. If you didn't ask for this, you can ignore this email.</p>` +
      `<p>สวัสดี ${safeName}<br>ลิงก์จะหมดอายุใน 1 ชั่วโมง ถ้าคุณไม่ได้ขอ ไม่ต้องทำอะไร</p>`,
  };
}