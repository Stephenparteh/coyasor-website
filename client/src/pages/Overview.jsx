import usePageMeta from '../hooks/usePageMeta'
import { pages } from '../data/pages'
import { overviewSections } from '../data/overview'
import PageHeader from '../components/ui/PageHeader'
import ContentSection from '../components/ui/ContentSection'

export default function Overview() {
  const page = pages.overview
  usePageMeta(page)
  return (
    <>
      <PageHeader title={page.heading} subtitle={page.subtitle} image={page.image} />
      {overviewSections.map((section, i) => (
        <ContentSection key={section.id} {...section} reverse={i % 2 === 1} />
      ))}
    </>
  )
}
