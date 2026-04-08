/**
 * @file 用户字母缩写生成工具。根据用户名生成首字母/前两词缩写。
 */
/**
 * 生成用户姓名缩写。
 * @param userName - 用户名原始字符串。
 * @returns 缩写字符串（单字母或前两词首字母）。
 */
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
