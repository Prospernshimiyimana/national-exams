/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://rwanda-exams-hub.com',
  generateRobotsTxt: true,
  outDir: 'public',
  generateIndexSitemap: true,
  sitemapSize: 7000,
  changefreq: 'daily',
  priority: 0.7,
  exclude: ['/admin/*', '/upload', '/login', '/signup', '/favorites'],
  transform: async (config, path) => {
    // Custom priority based on path
    let priority = 0.7;
    let changefreq = 'daily';

    if (path === '/') {
      priority = 1.0;
      changefreq = 'daily';
    } else if (path.startsWith('/exams')) {
      priority = 0.9;
      changefreq = 'daily';
    } else if (path.startsWith('/exams/')) {
      priority = 0.8;
      changefreq = 'weekly';
    }

    return {
      loc: path,
      priority,
      changefreq,
      lastmod: new Date().toISOString(),
    };
  },
};
