const path = require('path')
/**
 * Head Tag
 *
 * @param      {Object}  eleventyConfig
 */
module.exports = function(eleventyConfig) {
  const analytics = eleventyConfig.getFilter('analytics')
  const dublinCore = eleventyConfig.getFilter('dublinCore')
  const jsonld = eleventyConfig.getFilter('jsonld')
  const opengraph = eleventyConfig.getFilter('opengraph')
  const removeHTML = eleventyConfig.getFilter('removeHTML')
  const twitterCard = eleventyConfig.getFilter('twitterCard')
  const webComponents = eleventyConfig.getFilter('webComponents')

  const { application, figures, publication } = eleventyConfig.globalData

  /**
   * @param  {Object} params The Whole Dang Data Object, from base.11ty.js
   */
  return function (page) {
    const {
      abstract,
      canonicalURL,
      cover,
      lang,
      layout,
      title,
      translation
    } = page

    const pageLang = lang || publication.language || 'it'
    const publicationTitle = pageLang === 'en'
      ? publication.title_en || publication.title
      : publication.title

    const description = pageLang === 'en'
      ? publication.description.one_line_en || publication.description.full_en || publication.description.one_line || publication.description.full
      : publication.description.one_line || publication.description.full

    const isCover = layout === 'cover'
    const pageTitle = removeHTML(
      isCover
        ? publicationTitle
        : title ? `${title} | ${publicationTitle}` : publicationTitle
    )

    const publisherLinks = publication.publisher
      .filter(({ url }) => url)
      .map(({ url }) => `<link rel="publisher" href="${ url }">`)
      .join('\n')

    const contributorLinks = publication.contributor
      .filter(({ url }) => url)
      .map(({ url }) => `<link rel="author" href="${ url }">`)
      .join('\n')

    const keywords = publication.subject
      .filter(({ type }) => type === 'keyword' || type === 'keywords')
      .map(({ name }) => name)
      .join(', ')

    const keywordsMeta = keywords
      ? `<meta name="keywords" content="${keywords}">`
      : ''

    const repositoryURL = publication.repository_url || publication.repositoryUrl
    const versionHistoryLink = repositoryURL
      ? `<link rel="version-history" href="${repositoryURL}">`
      : ''

    let alternateLanguageLinks = ''
    if (translation) {
      const targetLang = pageLang === 'en' ? 'it' : 'en'
      const translationURL = new URL(translation, publication.url).href
      const italianURL = pageLang === 'it' ? canonicalURL : translationURL

      alternateLanguageLinks = `
        <link rel="alternate" hreflang="${pageLang}" href="${canonicalURL}">
        <link rel="alternate" hreflang="${targetLang}" href="${translationURL}">
        <link rel="alternate" hreflang="x-default" href="${italianURL}">`
    }

    return `
      <head>
        <meta charset="utf-8" />
        <meta http-equiv="X-UA-Compatible" content="IE=edge,chrome=1"/>
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <meta name="robots" content="${publication.robots || 'noindex, nofollow'}"/>

        <meta name="generator" content="${application.name} ${application.version}" />

        <title>${pageTitle}</title>

        <meta name="description" content="${description}">
        ${keywordsMeta}

        <link rel="canonical" href="${canonicalURL}">
        ${alternateLanguageLinks}
        ${versionHistoryLink}

        <script src="https://cdn.jsdelivr.net/npm/@digirati/canvas-panel-web-components@1.0.56" type="module"></script>
        <script src="https://cdn.jsdelivr.net/npm/@iiif/vault-helpers@latest/dist/index.umd.js"></script>

        ${publisherLinks}

        ${contributorLinks}

        ${dublinCore({ page })}

        ${opengraph({ canonicalURL, page })}

        ${twitterCard({ abstract, cover, layout, page })}

        <script type="application/ld+json">${jsonld({ canonicalURL, page })}</script>

        <link rel="icon" href="/_assets/images/icons/favicon.ico" />
        <!--
          styles are already imported in _assets/javascript/application/index.js
          and rendered as inline minified <style type="text/css">...</style> blocks,
          not using these file links
        -->
        <!-- <link rel="stylesheet" href="/_assets/styles/application.scss" /> -->
        <!-- <link rel="stylesheet" href="/_assets/styles/custom.css" /> -->

        <!-- {% render 'polyfills/template.html' %} -->

        ${analytics()}
      </head>
    `
  }
}
