const path = require('path')

/**
 * Renders <head> meta and link tags
 *
 * @param      {Object}  eleventyConfig
 * @param      {Object}  data
 * 
 * @return     {String}  HTML meta and link elements
 */
module.exports = function(eleventyConfig) {
  const { publication } = eleventyConfig.globalData

  return function ({ page } = {}) {
    const pageLang = page && page.lang ? page.lang : publication.language || 'it'
    const publicationTitle = pageLang === 'en'
      ? publication.title_en || publication.title
      : publication.title
    const description = pageLang === 'en'
      ? publication.description.one_line_en || publication.description.full_en || publication.description.one_line || publication.description.full
      : publication.description.one_line || publication.description.full
    const publicationDate = publication.pub_date instanceof Date
      ? publication.pub_date.toISOString().slice(0, 10)
      : publication.pub_date

    const links = [
      { rel: 'schema.dcterms', href: 'https://purl.org/dc/terms/' }
    ]

    const meta = [
      {
        name: 'dcterms.title',
        content: publicationTitle },
      {
        name: 'dcterms.date',
        content: publicationDate
      },
      {
        name: 'dcterms.description',
        content: description
      },
      {
        name: 'dcterms.identifier',
        content: publication.identifier.isbn && publication.identifier.isbn.replace(/-/g, '')
      },
      {
        name: 'dcterms.language',
        content: pageLang
      },
      {
        name: 'dcterms.rights',
        content: publication.copyright
      }
    ]

    publication.contributor.forEach((contributor) => {
      const { type, full_name, first_name, last_name } = contributor
      const name = full_name || `${first_name} ${last_name}`
      switch (type) {
        case 'primary':
          meta.push({ name: 'dcterms.creator', content: name })
          break
        case 'secondary':
          meta.push({ name: 'dcterms.contributor', content: name })
          break
        default:
          break
      }
    })

    publication.publisher.forEach(({ name, location }) => {
      meta.push({
        name: 'dcterms.publisher',
        content: location ? `${name}, ${location}` : name
      })
    })

    publication.subject.forEach(({ name }) => {
      meta.push({
        name: 'dcterms.subject',
        content: name
      })
    })

    const linkTags = links.map(({ rel, href }) => (
      `<link rel="${rel}" href="${href}">`
    ))

    const metaTags = meta
      .filter(({ content }) => content !== undefined && content !== null && content !== '')
      .map(({ name, content }) => (
        `<meta name="${name}" content="${content}">`
      ))

    return `
    ${linkTags.join('\n')}
    ${metaTags.join('\n')}
    `
  }
}
