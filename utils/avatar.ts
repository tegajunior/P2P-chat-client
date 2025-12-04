/**
 * Generate a random avatar using DiceBear API
 * DiceBear provides various avatar styles including: avataaars, pixel-art, adventurer, lorelei, etc.
 * @returns {string} URL to a random avatar
 */
export function generateRandomAvatar(): string {
  const styles = [
    'avataaars',
    'pixel-art',
    'adventurer',
    'lorelei',
    'bottts',
    'rings',
    'personas',
  ]
  const randomStyle = styles[Math.floor(Math.random() * styles.length)]
  const seed =
    Math.random().toString(36).substring(2, 15) +
    Math.random().toString(36).substring(2, 15)

  return `https://api.dicebear.com/7.x/${randomStyle}/svg?seed=${seed}`
}
