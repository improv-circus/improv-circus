import { ticketsRedirectScript } from './_models/tickets.js';

export default {
  permalink: '/tickets/index.html',
  eleventyExcludeFromCollections: true,
  eleventyComputed: {
    redirectScript: ({ shows }) => ticketsRedirectScript(shows),
  },
};
