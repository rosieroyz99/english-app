import type { Stage } from "../models/stages.js";

export type LevelInput = {
  key: string;
  stage: Stage;
  titleEn: string;
  titleTh: string;
  items: string[];
};

// The order here is the order on the path.
export const levels: LevelInput[] = [
  {
    key: "greetings", stage: "beginner", titleEn: "Greetings", titleTh: "การทักทาย",
    items: ["hello", "goodbye", "thank_you", "sorry", "good_morning", "good_night", "how_are_you", "nice_to_meet_you"],
  },
  {
    key: "numbers", stage: "beginner", titleEn: "Numbers", titleTh: "ตัวเลข",
    items: ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"],
  },
  {
    key: "animals", stage: "beginner", titleEn: "Animals", titleTh: "สัตว์",
    items: ["cat", "dog", "bird", "fish", "chicken", "cow", "monkey", "elephant"],
  },
  {
    key: "family", stage: "beginner", titleEn: "Family", titleTh: "ครอบครัว",
    items: ["mother", "father", "sister", "brother", "son", "daughter", "grandmother", "grandfather"],
  },
  {
    key: "ordering_food", stage: "intermediate", titleEn: "Ordering food", titleTh: "สั่งอาหาร",
    items: ["table_for_two", "see_menu", "i_would_like_this", "water_please", "not_spicy",
      "its_delicious", "for_here_or_to_go", "check_please"],
  },
];