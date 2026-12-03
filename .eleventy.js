module.exports = function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("assets");
  eleventyConfig.addPassthroughCopy({
    "node_modules/html2canvas/dist/html2canvas.min.js": "assets/html2canvas.min.js"
  });
  eleventyConfig.addPassthroughCopy("sw.js");

  // El README es documentación del repo, no una página del sitio.
  eleventyConfig.ignores.add("README.md");

  return {
    pathPrefix: "/cancionero/",
    dir: {
      input: ".",
      includes: "_includes",
      output: "_site"
    }
  };
};