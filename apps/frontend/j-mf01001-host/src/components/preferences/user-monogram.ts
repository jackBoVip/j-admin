export function getUserMonogram(userName: string) {
  const trimmedName = userName.trim();

  if (!trimmedName) {
    return 'U';
  }

  const words = trimmedName.split(/\s+/).filter(Boolean);

  if (words.length > 1) {
    return words
      .slice(0, 2)
      .map((word) => word[0]?.toUpperCase() ?? '')
      .join('');
  }

  return trimmedName.slice(0, 1).toUpperCase();
}
