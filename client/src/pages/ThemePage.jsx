import usePageMeta from '../hooks/usePageMeta'
import PageHeader from '../components/ui/PageHeader'
import ContentSection from '../components/ui/ContentSection'
import ImageCarousel from '../components/ui/ImageCarousel'
import SectionHeading from '../components/ui/SectionHeading'
import './ThemePage.css'

export default function ThemePage({ theme }) {
  usePageMeta({ title: `${theme.title} | COYASOR Liberia`, description: theme.metaDescription })
  return (
    <>
      <PageHeader title={theme.title} subtitle={theme.subtitle} image={theme.headerImage} />
      {/* Only shown when it adds something beyond the banner subtitle. */}
      {theme.intro && (
        <section className="section">
          <p className="container narrow theme-intro">{theme.intro}</p>
        </section>
      )}
      {theme.sections.map((section, i) => (
        <ContentSection key={section.heading} id={`${theme.slug}-${i}`} {...section} reverse={i % 2 === 0} />
      ))}
      <section className="section section-gray" aria-labelledby="gallery-heading">
        <div className="container">
          <SectionHeading heading="Gallery" id="gallery-heading" />
          <ImageCarousel images={theme.gallery} label={`${theme.title} gallery`} />
        </div>
      </section>
    </>
  )
}
