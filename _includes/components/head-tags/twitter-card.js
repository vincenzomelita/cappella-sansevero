const path = require('path')

/**
 * Renders <head> <meta> data tags for Twitter Cards
 *
 * @param      {Object}  eleventyConfig
 * @param      {Object}  globalData
 * 
 * @return     {String}  HTML meta and link elements
 */
module.exports = function(eleventyConfig) {
  const { config, publication } = eleventyConfig.globalData
  const { promo_image } = publication
  const { imageDir } = config.figures

  return function({ abstract, cover, layout, page }) {
    const pageLang = page && page.lang ? page.lang : publication.language || 'it'
    const publicationTitle = pageLang === 'en'
      ? publication.title_en || publication.title
      : publication.title
    const description = pageLang === 'en'
      ? publication.description.one_line_en || publication.description.full_en || publication.description.one_line || publication.description.full
      : publication.description.one_line || publication.description.full
    const socialTitle = layout === 'cover'
      ? publicationTitle
      : page && page.title ? page.title : publicationTitle
    const socialDescription = abstract || description
    const image = cover || promo_image
    const imageURL = image
      ? new URL(path.posix.join(imageDir, image), publication.url).toString()
      : null

    const meta = [
      {
        name: 'twitter:card',
        content: 'summary_large_image'
      },
      {
        name: 'twitter:title',
        content: socialTitle
      },
      {
        name: 'twitter:description',
        content: socialDescription
      },
      {
        name: 'twitter:image',
        content: imageURL
      }
    ]

    const metaTags = meta
      .filter(({ content }) => content !== undefined && content !== null && content !== '')
      .map(({ name, content }) => (
        `<meta name="${name}" content="${content}">`
      ))
    return `${metaTags.join('\n')}`
  }
}
