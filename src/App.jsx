import { useEffect, useMemo, useState } from 'react'
import { Routes, Route, useParams, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Destinations from './components/Destinations'
import Services from './components/Services'
import About from './components/About'
import Testimonials from './components/Testimonials'
import FAQ from './components/FAQ'
import Contact from './components/Contact'
import Footer from './components/Footer'
import CustomCircuit from './components/CustomCircuit'
import TripDetail from './components/TripDetail'
import NotFound from './components/NotFound'
import Seo from './components/Seo'
import { destinations, circuits } from './data/destinations'
import { useLanguage } from './i18n/useLanguage'
import { buildMeta } from './seo/meta'
import './App.css'

const allTrips = [...destinations, ...circuits]

function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

function HomePage() {
  const { lang, t } = useLanguage()
  const [customRoute, setCustomRoute] = useState('')

  const handleRequestCircuit = (route) => {
    setCustomRoute(route)
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })
  }

  const meta = useMemo(
    () => buildMeta({ lang, faq: t.faq.items.map(({ q, a }) => ({ q, a })) }),
    [lang, t],
  )

  return (
    <div className="app">
      <Seo meta={meta} />
      <a href="#main" className="skip-link">{t.a11y.skip}</a>
      <Navbar />
      <main id="main">
        <Hero />
        <Destinations destinations={destinations} />
        <Destinations destinations={circuits} isCircuits />
        <CustomCircuit onRequestCircuit={handleRequestCircuit} />
        <Services />
        <About />
        <Testimonials />
        <FAQ />
        <Contact customRoute={customRoute} />
      </main>
      <Footer />
    </div>
  )
}

function TripPage() {
  const { id } = useParams()
  const destination = allTrips.find((d) => d.id === id)

  if (!destination) return <NotFound />
  return <TripDetail destination={destination} />
}

function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/trip/:id" element={<TripPage />} />
        <Route path="/en" element={<HomePage />} />
        <Route path="/en/trip/:id" element={<TripPage />} />
        <Route path="/es" element={<HomePage />} />
        <Route path="/es/trip/:id" element={<TripPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}

export default App
