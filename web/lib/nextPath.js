// Where to go after logging in, from a link like /login?next=/recipes/new.
// Only paths on THIS site are allowed. "//evil.example" also starts with /, but the browser
// treats it as another website, so a crafted login link could send people to a fake page.
export function safeNextPath(next) {
  if (typeof next !== 'string' || !next.startsWith('/') || next.startsWith('//')) {
    return '/recipes';
  }
  // Browsers drop tabs and line breaks from URLs and read \ as /, so block those too.
  for (const character of next) {
    if (character === '\\' || character < ' ') return '/recipes';
  }
  return next;
}
