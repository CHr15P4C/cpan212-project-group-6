// Where the Express API runs: web/.env on your computer, the project's Environment Variables on Vercel.
let API_URL = process.env.API_URL;
if (!API_URL) {
  // next build sets NODE_ENV to production. Stop the build with a clear message instead of
  // deploying a site that calls localhost:4000, which doesn't exist on Vercel.
  if (process.env.NODE_ENV === 'production') {
    throw new Error('API_URL is not set. On Vercel, add it under Settings > Environment Variables, then redeploy.');
  }
  API_URL = 'http://localhost:4000';
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  // The browser only talks to Next.js. /api/... is passed on to the Express API.
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: API_URL + '/api/:path*',
      },
    ];
  },
};

export default nextConfig;