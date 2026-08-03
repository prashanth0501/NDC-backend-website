import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.nagarjunadegreecollege.co.in';

  // These are the core static routes. In a fully dynamic app, 
  // you would also fetch blogs, departments, etc. to append here.
  const routes = [
    '',
    '/about-ndc',
    '/admissions',
    '/alumni',
    '/apply-now',
    '/certificate-courses',
    '/contact-us',
    '/departments',
    '/gallery',
    '/library',
    '/research',
    '/sports',
    '/students',
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: route === '' ? 1 : 0.8,
  }));
}
