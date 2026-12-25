export type ItemInput = {
  key: string;
  kind: "word" | "phrase" | "sentence";
  english: string;
  thai: string;
  emoji?: string;
  image?: string; // file name in client/public/images/items; no image = show the emoji
};

export const items: ItemInput[] = [
  // Greetings
  { key: "hello", kind: "word", english: "hello", thai: "สวัสดี", emoji: "🙋", image: "hello.webp" },
  { key: "goodbye", kind: "word", english: "goodbye", thai: "ลาก่อน", emoji: "👋", image: "goodbye.webp" },
  { key: "thank_you", kind: "phrase", english: "thank you", thai: "ขอบคุณ", emoji: "🙏", image: "thank_you.webp" },
  { key: "sorry", kind: "word", english: "sorry", thai: "ขอโทษ", emoji: "😔", image: "sorry.webp" },
  { key: "good_morning", kind: "phrase", english: "good morning", thai: "สวัสดีตอนเช้า", emoji: "☀️", image: "good_morning.webp" },
  { key: "good_night", kind: "phrase", english: "good night", thai: "ราตรีสวัสดิ์", emoji: "🌙", image: "good_night.webp" },
  { key: "how_are_you", kind: "sentence", english: "How are you?", thai: "สบายดีไหม", emoji: "😊", image: "how_are_you.webp" },
  { key: "nice_to_meet_you", kind: "phrase", english: "Nice to meet you.", thai: "ยินดีที่ได้รู้จัก", emoji: "🤝", image: "nice_to_meet_you.webp" },

  // Family
  { key: "mother", kind: "word", english: "mother", thai: "แม่", emoji: "👩", image: "mother.webp" },
  { key: "father", kind: "word", english: "father", thai: "พ่อ", emoji: "👨", image: "father.webp" },
  { key: "sister", kind: "word", english: "sister", thai: "พี่สาว / น้องสาว", emoji: "👭", image: "sister.webp" },
  { key: "brother", kind: "word", english: "brother", thai: "พี่ชาย / น้องชาย", emoji: "👬", image: "brother.webp" },
  { key: "son", kind: "word", english: "son", thai: "ลูกชาย", emoji: "👦", image: "son.webp" },
  { key: "daughter", kind: "word", english: "daughter", thai: "ลูกสาว", emoji: "👧", image: "daughter.webp" },
  { key: "grandmother", kind: "word", english: "grandmother", thai: "ยาย / ย่า", emoji: "👵", image: "grandmother.webp" },
  { key: "grandfather", kind: "word", english: "grandfather", thai: "ตา / ปู่", emoji: "👴", image: "grandfather.webp" },

  // Animals
  { key: "cat", kind: "word", english: "cat", thai: "แมว", emoji: "🐱", image: "cat.webp" },
  { key: "dog", kind: "word", english: "dog", thai: "สุนัข", emoji: "🐶", image: "dog.webp" },
  { key: "bird", kind: "word", english: "bird", thai: "นก", emoji: "🐦", image: "bird.webp" },
  { key: "fish", kind: "word", english: "fish", thai: "ปลา", emoji: "🐟", image: "fish.webp" },
  { key: "chicken", kind: "word", english: "chicken", thai: "ไก่", emoji: "🐔", image: "chicken.webp" },
  { key: "cow", kind: "word", english: "cow", thai: "วัว", emoji: "🐮", image: "cow.webp" },
  { key: "monkey", kind: "word", english: "monkey", thai: "ลิง", emoji: "🐵", image: "monkey.webp" },
  { key: "elephant", kind: "word", english: "elephant", thai: "ช้าง", emoji: "🐘", image: "elephant.webp" },

  // Numbers
  { key: "one", kind: "word", english: "one", thai: "หนึ่ง", emoji: "1️⃣", image: "one.webp" },
  { key: "two", kind: "word", english: "two", thai: "สอง", emoji: "2️⃣", image: "two.webp" },
  { key: "three", kind: "word", english: "three", thai: "สาม", emoji: "3️⃣", image: "three.webp" },
  { key: "four", kind: "word", english: "four", thai: "สี่", emoji: "4️⃣", image: "four.webp" },
  { key: "five", kind: "word", english: "five", thai: "ห้า", emoji: "5️⃣", image: "five.webp" },
  { key: "six", kind: "word", english: "six", thai: "หก", emoji: "6️⃣", image: "six.webp" },
  { key: "seven", kind: "word", english: "seven", thai: "เจ็ด", emoji: "7️⃣", image: "seven.webp" },
  { key: "eight", kind: "word", english: "eight", thai: "แปด", emoji: "8️⃣", image: "eight.webp" },
  { key: "nine", kind: "word", english: "nine", thai: "เก้า", emoji: "9️⃣", image: "nine.webp" },
  { key: "ten", kind: "word", english: "ten", thai: "สิบ", emoji: "🔟", image: "ten.webp" },

  // Ordering food
  { key: "table_for_two", kind: "sentence", english: "A table for two, please.", thai: "ขอโต๊ะสำหรับสองคน", emoji: "🍽️", image: "table_for_two.webp" },
  { key: "see_menu", kind: "sentence", english: "Can I see the menu, please?", thai: "ขอดูเมนูหน่อย", emoji: "📋", image: "see_menu.webp" },
  { key: "i_would_like_this", kind: "sentence", english: "I would like this one.", thai: "เอาอันนี้", emoji: "👉", image: "i_would_like_this.webp" },
  { key: "water_please", kind: "phrase", english: "Water, please.", thai: "ขอน้ำเปล่า", emoji: "💧", image: "water_please.webp" },
  { key: "not_spicy", kind: "phrase", english: "Not spicy, please.", thai: "ขอไม่เผ็ด", emoji: "🌶️", image: "not_spicy.webp" },
  { key: "its_delicious", kind: "sentence", english: "It's delicious!", thai: "อร่อยมาก", emoji: "😋", image: "its_delicious.webp" },
  { key: "for_here_or_to_go", kind: "sentence", english: "For here or to go?", thai: "ทานที่นี่หรือกลับบ้าน", emoji: "🥡", image: "for_here_or_to_go.webp" },
  { key: "check_please", kind: "sentence", english: "Can I have the check, please?", thai: "ขอเช็คบิลด้วย", emoji: "🧾", image: "check_please.webp" },
];