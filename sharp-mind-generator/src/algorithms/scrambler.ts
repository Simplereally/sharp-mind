export function scrambleWord(word: string): string {
  const letters = word.split('');
  
  // Fisher-Yates shuffle
  for (let i = letters.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  
  const scrambled = letters.join('');
  
  // If scrambled is same as original, try again
  if (scrambled === word && word.length > 1) {
    return scrambleWord(word);
  }
  
  return scrambled;
}
