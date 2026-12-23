export type ItemInput = {
  key: string;
  kind: "word" | "phrase" | "sentence";
  english: string;
  thai: string;
  emoji?: string;
};

export const items: ItemInput[] = [
  // Greetings
  { key: "hello", kind: "word", english: "hello", thai: "สวัสดี", emoji: "🙋" },
  { key: "goodbye", kind: "word", english: "goodbye", thai: "ลาก่อน", emoji: "👋" },
  { key: "thank_you", kind: "phrase", english: "thank you", thai: "ขอบคุณ", emoji: "🙏" },
  { key: "sorry", kind: "word", english: "sorry", thai: "ขอโทษ", emoji: "😔" },
  { key: "good_morning", kind: "phrase", english: "good morning", thai: "สวัสดีตอนเช้า", emoji: "☀️" },
  { key: "good_night", kind: "phrase", english: "good night", thai: "ราตรีสวัสดิ์", emoji: "🌙" },
  { key: "how_are_you", kind: "sentence", english: "How are you?", thai: "สบายดีไหม", emoji: "😊" },
  { key: "nice_to_meet_you", kind: "phrase", english: "Nice to meet you.", thai: "ยินดีที่ได้รู้จัก", emoji: "🤝" },

  // Family
  { key: "mother", kind: "word", english: "mother", thai: "แม่", emoji: "👩" },
  { key: "father", kind: "word", english: "father", thai: "พ่อ", emoji: "👨" },
  { key: "sister", kind: "word", english: "sister", thai: "พี่สาว / น้องสาว", emoji: "👭" },
  { key: "brother", kind: "word", english: "brother", thai: "พี่ชาย / น้องชาย", emoji: "👬" },
  { key: "son", kind: "word", english: "son", thai: "ลูกชาย", emoji: "👦" },
  { key: "daughter", kind: "word", english: "daughter", thai: "ลูกสาว", emoji: "👧" },
  { key: "grandmother", kind: "word", english: "grandmother", thai: "ยาย / ย่า", emoji: "👵" },
  { key: "grandfather", kind: "word", english: "grandfather", thai: "ตา / ปู่", emoji: "👴" },

  // Ordering food
  { key: "table_for_two", kind: "sentence", english: "A table for two, please.", thai: "ขอโต๊ะสำหรับสองคน", emoji: "🍽️" },
  { key: "see_menu", kind: "sentence", english: "Can I see the menu, please?", thai: "ขอดูเมนูหน่อย", emoji: "📋" },
  { key: "i_would_like_this", kind: "sentence", english: "I would like this one.", thai: "เอาอันนี้", emoji: "👉" },
  { key: "water_please", kind: "phrase", english: "Water, please.", thai: "ขอน้ำเปล่า", emoji: "💧" },
  { key: "not_spicy", kind: "phrase", english: "Not spicy, please.", thai: "ขอไม่เผ็ด", emoji: "🌶️" },
  { key: "its_delicious", kind: "sentence", english: "It's delicious!", thai: "อร่อยมาก", emoji: "😋" },
  { key: "for_here_or_to_go", kind: "sentence", english: "For here or to go?", thai: "ทานที่นี่หรือกลับบ้าน", emoji: "🥡" },
  { key: "check_please", kind: "sentence", english: "Can I have the check, please?", thai: "ขอเช็คบิลด้วย", emoji: "🧾" },
];