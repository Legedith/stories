# Stories

[Read the stories](https://legedith.github.io/stories/)

GitHub Pages publishes the root of main. Every story has a directory containing a standalone HTML page. The book list and English text are readable without JavaScript. The settings menu preserves language, theme and text size locally. Place in each story is saved by paragraph.

To publish or edit a story, update stories.js with a unique lowercase URL slug, ISO date, and matching arrays of scenes and paragraphs in en, hi and te. Use paired asterisks for emphasis. Add a cover named after the slug with the .svg extension.

Run `node build.cjs` and commit the generated index.html and story directories alongside the sources. There are no package dependencies. The generator embeds styles.css, preferences.js and app.js to keep each page independent of cached scripts. The index sorts by publication date and redirects the old fragment links to the new story URLs.
