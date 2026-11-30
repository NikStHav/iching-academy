// Build-time flags. CI replaces BUILD with the run number. Keep the defaults in the repository.
export const BUILD = 'local';
// tools/build-web.cjs sets WEB_BUILD = true for the website version (adds store links and a service worker).
export const WEB_BUILD = false;
