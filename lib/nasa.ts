import axios from 'axios'
import type { APODItem, MarsPhoto, MoonPhoto, NearEarthObject } from '@/types/nasa'

const API_KEY = process.env.NASA_API_KEY || process.env.NEXT_PUBLIC_NASA_API_KEY
const BASE_URL = process.env.NASA_BASE_URL || process.env.NEXT_PUBLIC_NASA_BASE_URL

const nasa = axios.create({ baseURL: BASE_URL, timeout: 30000 })

const APOD_BASE = 'https://science.nasa.gov/wp-json/wp/v2/apod-basic'

interface RawAPODItem {
  date: string
  title: string
  explanation?: string
  hdurl?: string
  media_type: string
  copyright?: string
}

interface NasaImageDataItem {
  nasa_id: string
  title: string
  description?: string
  date_created?: string
  keywords?: string[]
}

interface NasaImageLink {
  href: string
  rel?: string
  render?: string
}

interface NasaImageSearchItem {
  href: string
  data: NasaImageDataItem[]
  links?: NasaImageLink[]
}

interface NasaImageSearchResponse {
  collection?: {
    items?: NasaImageSearchItem[]
  }
}

interface NeoFeedResponse {
  near_earth_objects: Record<string, NearEarthObject[]>
}

const stripHtml = (html?: string): string => html?.replace(/<[^>]*>/g, '') || ''

export const getAPOD = async (count = 12): Promise<APODItem[]> => {
  const res = await axios.get<RawAPODItem[]>(APOD_BASE, { params: { per_page: count } })
  return res.data
    .filter((p): p is RawAPODItem & { hdurl: string } => p.media_type === 'image' && Boolean(p.hdurl))
    .slice(0, count)
    .map((p) => ({
      date: p.date,
      title: p.title,
      explanation: stripHtml(p.explanation),
      url: p.hdurl,
      hdurl: p.hdurl,
      media_type: 'image',
      copyright: stripHtml(p.copyright || ''),
    }))
}

export const getTodayAPOD = async (): Promise<APODItem | null> => {
  const res = await axios.get<RawAPODItem[]>(APOD_BASE, { params: { per_page: 1 } })
  const p = res.data?.[0]
  if (!p || !p.hdurl) return null
  return {
    date: p.date,
    title: p.title,
    explanation: stripHtml(p.explanation),
    url: p.hdurl,
    media_type: 'image',
  }
}

const NASA_IMAGES_URL = 'https://images-api.nasa.gov/search'

const fetchNasaImageItems = async (query: string): Promise<NasaImageSearchItem[]> => {
  const res = await axios.get<NasaImageSearchResponse>(NASA_IMAGES_URL, {
    params: { q: query, media_type: 'image', page_size: 12 },
  })
  return res.data.collection?.items || []
}

const mapNasaImageItems = <T>(
  items: NasaImageSearchItem[],
  mapper: (meta: NasaImageDataItem, imgSrc: string, totalCount: number) => T
): T[] =>
  items.slice(0, 12).flatMap((item) => {
    const imgSrc = item.links?.[0]?.href
    const meta = item.data?.[0]
    if (!imgSrc || !meta) return []
    return [mapper(meta, imgSrc, items.length)]
  })

export const getMarsPhotos = async (rover = 'curiosity'): Promise<MarsPhoto[]> => {
  const items = await fetchNasaImageItems('mars panorama rover surface')
  return mapNasaImageItems(items, (meta, imgSrc, totalCount) => ({
    id: meta.nasa_id,
    img_src: imgSrc,
    camera: { name: rover.toUpperCase(), full_name: meta.title },
    sol: meta.date_created?.split('T')[0] || '',
    earth_date: meta.date_created?.split('T')[0] || '',
    rover: {
      name: rover.charAt(0).toUpperCase() + rover.slice(1),
      status: 'Active',
      total_photos: totalCount,
    },
  }))
}

export const getNearEarthObjects = async (): Promise<NearEarthObject[]> => {
  const today = new Date().toISOString().split('T')[0]
  const res = await nasa.get<NeoFeedResponse>('/neo/rest/v1/feed', {
    params: { api_key: API_KEY, start_date: today, end_date: today },
  })
  const neos = res.data.near_earth_objects[today] || []
  return neos
    .sort(
      (a, b) =>
        Number(a.close_approach_data[0].miss_distance.kilometers) -
        Number(b.close_approach_data[0].miss_distance.kilometers)
    )
    .slice(0, 8)
}

export const getMoonPhotos = async (query = 'moon surface apollo'): Promise<MoonPhoto[]> => {
  const items = await fetchNasaImageItems(query)
  return mapNasaImageItems(items, (meta, imgSrc) => ({
    id: meta.nasa_id,
    img_src: imgSrc,
    title: meta.title,
    description: meta.description,
    date: meta.date_created?.split('T')[0] || '',
    keywords: meta.keywords || [],
  }))
}

export default nasa
