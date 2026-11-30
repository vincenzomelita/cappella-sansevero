const path = require('path')

/**
 * Renders <head> <meta> data tags for Open Graph protocol data
 *
 * @param      {Object}  eleventyConfig
 * @param      {Object}  data
 * 
 * @return     {String}  HTML meta and link elements
 */
module.exports = function(eleventyConfig) {
  const { config, publication } = eleventyConfig.globalData
  const { imageDir } = config.figures

  return function ({ canonicalURL, page }) {
    const { identifier, promo_image, pub_date, pub_type, url } = publication
    const publicationDate = pub_date instanceof Date
      ? pub_date.toISOString().slice(0, 10)
      : pub_date
    const pageType = page && page.type
    const pageLang = page && page.lang ? page.lang : publication.language || 'it'
    const publicationTitle = pageLang === 'en'
      ? publication.title_en || publication.title
      : publication.title
    const description = pageLang === 'en'
      ? publication.description.one_line_en || publication.description.full_en || publication.description.one_line || publication.description.full
      : publication.description.one_line || publication.description.full
    const isCover = page && page.layout === 'cover'
    const socialTitle = isCover
      ? publicationTitle
      : page && page.title ? page.title : publicationTitle
    const socialDescription = page && page.abstract ? page.abstract : description
    const image = page && page.cover ? page.cover : promo_image
    const imageURL = image
      ? new URL(path.posix.join(imageDir, image), url).toString()
      : null

    const meta = [
      {
        property: 'og:title',
        content: socialTitle
      },
      {
        property: 'og:url',
        content: canonicalURL || new URL((page && page.url) || '/', url).toString()
      },
      {
        property: 'og:image',
        content: imageURL
      },
      {
        property: 'og:description',
        content: socialDescription
      },
      {
        property: 'og:locale',
        content: pageLang === 'en' ? 'en_GB' : 'it_IT'
      },
      {
        property: 'og:site_name',
        content: publicationTitle
      }
    ]

    if (pageType != 'essay' && pub_type === 'book') {
      meta.push({ property: 'og:type', content: 'book' })
      meta.push({
        property: 'og:book:isbn', content: identifier.isbn && identifier.isbn.replace(/-/g, '')
      })
      meta.push({ property: 'og:book:release_date', content: publicationDate })
    } else {
      meta.push({ property: 'og:type', content: 'article' })
      meta.push({ property: 'og:article:published_time', content: publicationDate })
    }

    publication.contributor.forEach((contributor, { id }) => {
      if (!id) return
      contributor = publication.contributor[id] && contributor

      const { type, full_name, first_name, last_name } = contributor
      const name = full_name || `${first_name} ${last_name}`

      if (pageType === 'essay') {
        meta.push({ name: 'og:article:author', content: name })
      } else if (pub_type === 'book' && type === 'primary') {
        meta.push({ name: 'og:book:author', content: name })
      }
    })

    const metaTags = meta
      .filter(({ content }) => content !== undefined && content !== null && content !== '')
      .map(({ property, name, content }) => (
        `<meta ${property ? `property="${property}"` : `name="${name}"`} content="${content}">`
      ))
    return `${metaTags.join('\n')}`
  }
}
