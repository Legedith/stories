# Stories

A static, multilingual story reader for GitHub Pages. The site supports English, Hindi and Telugu, with light, dark and system appearance preferences.

## Publishing

In the repository's Pages settings, choose **Deploy from a branch**, then **main** and **/ (root)**. GitHub Pages serves the site at https://legedith.github.io/stories/.

## Adding a story

Edit `stories.js` and add an object to the `STORIES` array. Each story needs a unique URL-safe `id`, a publication date in `YYYY-MM-DD` format, translated titles and translated text. The reader sorts stories by publication date, newest first, and opens the newest by default.

Each language's text is an array of scenes. Each scene is an array of paragraphs. Use the existing story as a template. For example

```js
{
  id: "my-next-story",
  published: "2027-01-01",
  titles: { en: "My Next Story", hi: "मेरी अगली कहानी", te: "నా తదుపరి కథ" },
  text: {
    en: [["First paragraph.", "Second paragraph."]],
    hi: [["पहला अनुच्छेद।", "दूसरा अनुच्छेद।"]],
    te: [["మొదటి పేరా.", "రెండవ పేరా."]]
  }
}
```

Commit changes to `main`. Story links use the story ID as a URL fragment. Readers' language and appearance preferences are saved in their browser when local storage is available.
