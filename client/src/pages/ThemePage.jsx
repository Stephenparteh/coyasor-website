import usePageMeta from '../hooks/usePageMeta'
import useGallery from '../hooks/useGallery'
import PageHeader from '../components/ui/PageHeader'
import ContentSection from '../components/ui/ContentSection'
import ImageCarousel from '../components/ui/ImageCarousel'
import SectionHeading from '../components/ui/SectionHeading'
import ThemeIntro from '../components/sections/ThemeIntro'
import ThemeVideo from '../components/sections/ThemeVideo'
import './ThemePage.css'

// The admin's gallery sections and the thematic pages' slugs.
const SECTION = { diplomacy: 'diplomacy', democracy: 'democracy', 'climate-change': 'climate', empowerment: 'empowerment' }

export default function ThemePage({ theme }) {
  const gallery = useGallery(SECTION[theme.slug] ?? 'general', theme.gallery)
  usePageMeta({ title: `${theme.title} | COYASOR Liberia`, description: theme.metaDescription })
  return (
    <>
      <PageHeader title={theme.title} subtitle={theme.subtitle} image={theme.headerImage} />
      {/* Only shown when it adds something beyond the banner subtitle. */}
      {theme.introLine && (
        <section className="section">
          <p className="container narrow theme-intro">{theme.introLine}</p>
        </section>
      )}
      {theme.intro && <ThemeIntro intro={theme.intro} id={`${theme.slug}-intro-heading`} />}
      {theme.video?.url && <ThemeVideo video={theme.video} id={`${theme.slug}-video-heading`} />}
      {theme.sections.map((section, i) => (
        <ContentSection key={section.heading} id={`${theme.slug}-${i}`} {...section} reverse={i % 2 === 0} />
      ))}
      <section className="section section-gray" aria-labelledby="gallery-heading">
        <div className="container">
          <SectionHeading heading="Gallery" id="gallery-heading" />
          <ImageCarousel images={gallery} label={`${theme.title} gallery`} />
        </div>
      </section>
    </>
  )
}
