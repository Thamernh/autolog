/** Static export: the whole site and both portals are plain files, so they host on Hostinger shared hosting. */
export default {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  transpilePackages: ['@autolog/core'],
};
