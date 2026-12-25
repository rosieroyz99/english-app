const RATE_KEY = "meowdee_rate";

export function getRate(): number {
  return Number(localStorage.getItem(RATE_KEY)) || 0.85; // a little slower, for learners
}

export function setRate(rate: number): void {
  localStorage.setItem(RATE_KEY, String(rate));
}

export function canSpeak(): boolean {
  return "speechSynthesis" in window;
}

export function speak(text: string): void {
  if (!canSpeak()) return;
  window.speechSynthesis.cancel(); // stop anything still talking
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = getRate();
  window.speechSynthesis.speak(utterance);
}