export function canSpeak(): boolean {
  return "speechSynthesis" in window;
}

export function speak(text: string): void {
  if (!canSpeak()) return;
  window.speechSynthesis.cancel(); // stop anything still talking
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = 0.85; // a little slower, for learners
  window.speechSynthesis.speak(utterance);
}