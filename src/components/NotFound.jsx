import { Link } from 'react-router-dom'
import { useLanguage } from '../i18n/useLanguage'
import { homePath } from '../seo/paths'
import { buildMeta } from '../seo/meta'
import Seo from './Seo'

function NotFound() {
  const { lang, t } = useLanguage()

  return (
    <main className="not-found">
      <Seo meta={buildMeta({ lang, notFound: true })} />
      <h1>{t.pages.notFoundTitle}</h1>
      <p>{t.pages.notFoundText}</p>
      <Link to={homePath(lang)} className="btn btn-primary">{t.pages.backHome}</Link>
    </main>
  )
}

export default NotFound
