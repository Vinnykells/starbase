import Navbar from '@/components/Navbar'
import Hero from '@/components/Hero'
import APODSection from '@/components/APODSection'
import MoonSection from '@/components/MoonSection'
import MarsSection from '@/components/MarsSection'
import AsteroidSection from '@/components/AsteroidSection'
import StatsSection from '@/components/StatsSection'
import Footer from '@/components/Footer'
import Stars from '@/components/Stars'
import { getTodayAPOD, getAPOD, getMarsPhotos, getMoonPhotos, getNearEarthObjects } from '@/lib/nasa'

export const revalidate = 3600

const getErrorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error)

export default async function Home() {
  const [todayAPOD, apodGallery, marsPhotos, moonPhotos, asteroids] = await Promise.all([
    getTodayAPOD().catch((e: unknown) => { console.error('APOD today error:', getErrorMessage(e)); return null }),
    getAPOD(12).catch((e: unknown) => { console.error('APOD gallery error:', getErrorMessage(e)); return [] }),
    getMarsPhotos().catch((e: unknown) => { console.error('Mars photos error:', getErrorMessage(e)); return [] }),
    getMoonPhotos().catch((e: unknown) => { console.error('Moon photos error:', getErrorMessage(e)); return [] }),
    getNearEarthObjects().catch((e: unknown) => { console.error('Asteroids error:', getErrorMessage(e)); return [] }),
  ])

  return (
    <main className="bg-space-black min-h-screen relative">
      <Stars />
      <div className="relative z-10">
        <Navbar />
        <Hero apod={todayAPOD} />
        <StatsSection />
        <APODSection photos={apodGallery} />
        <MarsSection photos={marsPhotos} />
        <MoonSection photos={moonPhotos} />
        <AsteroidSection asteroids={asteroids} />
        <Footer />
      </div>
    </main>
  )
}
