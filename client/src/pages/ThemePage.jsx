import usePageMeta from '../hooks/usePageMeta'
import PageHeader from '../components/ui/PageHeader'
import ContentSection from '../components/ui/ContentSection'
import ImageCarousel from '../components/ui/ImageCarousel'
import SectionHeading from '../components/ui/SectionHeading'
import './ThemePage.css'

export default function ThemePage({ theme }) {
  usePageMeta({ title: `${theme.title} | COYASOR Liberia`, description: theme.metaDescription })
  const { newSections } = theme
  return (
    <>
      <PageHeader title={theme.title} subtitle={theme.subtitle} image={theme.image} />
      <section className="section">
        <p className="container narrow theme-intro">{theme.intro}</p>
      </section>
      {theme.sections.map((section, i) => (
        <ContentSection key={section.heading} id={`${theme.slug}-${i}`} {...section} reverse={i % 2 === 0} />
      ))}
      {newSections && (
        <section className="section new-sections" aria-labelledby="new-sections-heading">
          <div className="container">
            <SectionHeading heading={newSections.heading} id="new-sections-heading" />
            <p className="new-sections-note">{newSections.note}</p>
            <div className="grid grid-2">
              {newSections.blocks.map((block) => (
                <article key={block.heading} className="card card-body">
                  <h3>{block.heading}</h3>
                  <p>{block.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
      <section className="section" aria-labelledby="gallery-heading">
        <div className="container">
          <SectionHeading heading="Gallery" id="gallery-heading" />
          <ImageCarousel images={theme.gallery} label={`${theme.title} gallery`} />
        </div>
      </section>
    </>
  )
}
