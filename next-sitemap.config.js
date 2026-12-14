/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: 'https://www.kenshinman.me', // Replace with your actual domain
  generateRobotsTxt: true,
  generateIndexSitemap: false, // Since this is a small site, we don't need index sitemap
  outDir: 'public',
  changefreq: 'monthly',
  priority: 0.7,
  exclude: ['/404', '/projects', '/api/*'], // Exclude any pages you don't want in sitemap
  robotsTxtOptions: {
    policies: [
      {
        userAgent: '*',
        allow: '/',
      },
    ],
  },
}