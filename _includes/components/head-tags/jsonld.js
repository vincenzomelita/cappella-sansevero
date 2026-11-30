const path = require('path')

/**
 * Renders a JSON-LD representation of the page
 *
 * @param      {Object}  eleventyConfig
 * @param      {Object}  data
 * 
 * @return     {String}  An HTML script element with JSON-LD
 */
module.exports = function(eleventyConfig) {
  const { config, publication } = eleventyConfig.globalData
  const { imageDir } = config.figures

  return function ({ canonicalURL, page }) {
    const { abstract, contributor, cover, title } = page
    const pageLang = page.lang || publication.language || 'it'
    const publicationTitle = pageLang === 'en'
      ? publication.title_en || publication.title
      : publication.title
    const publicationDescription = pageLang === 'en'
      ? publication.description.full_en || publication.description.one_line_en || publication.description.full || publication.description.one_line || ''
      : publication.description.full || publication.description.one_line || ''

    const isCover = page.layout === 'cover'

    const pageContributors = contributor
      ? contributor.map((contributor, { id }) => {
          contributor = id ? publication.contributor[id] : contributor
          if (!contributor) return
          const { full_name, first_name, last_name } = contributor
          return {
            type: 'Person',
            name: full_name || `${first_name} ${last_name}`
          }
        }).filter(Boolean)
      : []

    const publicationContributors = publication.contributor
      .filter((contributor) => contributor.type === 'primary')
      .map((contributor) => {
        const { full_name, first_name, last_name } = contributor
        return {
          type: 'Person',
          name: full_name || `${first_name} ${last_name}`,
          jobTitle: contributor.title,
          affiliation: contributor.affiliation,
          identifier: contributor.url
        }
      })

    const publicationDate = publication.pub_date instanceof Date
      ? publication.pub_date.toISOString().slice(0, 10)
      : publication.pub_date

    const isbn = publication.identifier.isbn
    const promoImage = publication.promo_image
      ? new URL(path.posix.join(imageDir, publication.promo_image), publication.url).toString()
      : undefined
    const pageImage = cover
      ? new URL(path.posix.join(imageDir, cover), publication.url).toString()
      : promoImage

    const Book = {
      type: 'Book',
      name: publicationTitle,
      description: publicationDescription.replace(/\n/g,' '),
      isbn: isbn && isbn.replace(/-/g, ''),
      inLanguage: pageLang
    }

    const Periodical = {
      type: 'PublicationIssue',
      name: publicationTitle,
      description: publicationDescription.replace(/\n/g,' '),
      issueNumber: publication.series_issue_number,
      isPartOf: {
        type: 'Periodical',
        name: publicationTitle,
        issn: publication.identifier.issn
      }
    }

    const WebSite = {
      type: 'WebSite',
      name: publicationTitle,
      inLanguage: pageLang
    }

    const partOf = (type) => {
      switch (true) {
        case type === 'book':
          return Book
        case type === 'journal-periodical':
          return Periodical
        default:
          return WebSite
      }
    }

    const about = publication.subject
      .filter(({ type }) => type === 'getty')
      .map(({ identifier, name }) => {
        const vocab = {
          '/aat/': 'Thing',
          '/tgn/': 'Place',
          '/ulan/': 'Person'
        }
        return {
          type: vocab[identifier] || 'Thing',
          name,
          identifier
        }
      })

    const publishers = publication.publisher.map(({ name, location, url }) => {
      const publisher = {
        type: 'Organization',
        name,
        identifier: url
      }
      if (location) {
        publisher.location = {
          type: 'PostalAddress',
          addressLocality: location
        }
      }
      return publisher
    })

    const revision = Array.isArray(publication.revision_history)
      ? publication.revision_history.find(({ date }) => date)
      : publication.revision_history

    const Article = {
      '@type': 'Article',
      author: [...pageContributors],
      description: (abstract || publicationDescription).replace(/\n/g,' '),
      headline: isCover ? publicationTitle : title || publicationTitle,
      image: pageImage,
      inLanguage: pageLang,
      partOf: {
        ...partOf(publication.pub_type),
        about,
        author: [...publicationContributors],
        datePublished: publicationDate,
        dateModified: revision && revision.date,
        image: promoImage,
        license: publication.license.url,
        keywords: publication.subject
          .filter(({ type }) => type === 'keyword' || type === 'keywords')
          .map(({ name }) => name)
          .toString(),
        publisher: publishers,
        url: publication.url
      },
      url: canonicalURL
    }

    return JSON.stringify(
      {
        '@context': 'http://schema.org/',
        ...Article
      }
    )
  }
}
