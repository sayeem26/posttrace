/* PostTrace settings shared by everyone who opens this copy of the site.

   youtubeApiKey: a YouTube Data API v3 browser key. It turns on exact
   YouTube upload times and view counts on the Date & views page.
   Restrict the key in Google Cloud to "YouTube Data API v3" and to your
   site's address (Application restrictions > Websites), because anything
   in this file is visible to visitors. Leave empty to let each person add
   their own key on the Date & views page. */
window.POSTTRACE_CONFIG = {
  // Address of the Cloudflare Worker that reads Pinterest pin dates.
  pinterestHelper: 'https://posttrace-pinterest.sayeem-ccai.workers.dev',
  youtubeApiKey: 'AIzaSyB0_rW5U5TROOvz2g4qTXot4kLMXDR7S6w'
};
