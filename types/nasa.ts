export interface APODItem {
  date: string
  title: string
  explanation: string
  url: string
  hdurl?: string
  media_type: string
  copyright?: string
}

export interface MarsPhoto {
  id: string
  img_src: string
  camera: {
    name: string
    full_name: string
  }
  sol: string
  earth_date: string
  rover: {
    name: string
    status: string
    total_photos: number
  }
}

export interface MoonPhoto {
  id: string
  img_src: string
  title: string
  description?: string
  date: string
  keywords: string[]
}

export interface CloseApproachData {
  close_approach_date: string
  relative_velocity: {
    kilometers_per_hour: string
  }
  miss_distance: {
    astronomical: string
    kilometers: string
  }
}

export interface NearEarthObject {
  id: string
  name: string
  is_potentially_hazardous_asteroid: boolean
  estimated_diameter: {
    kilometers: {
      estimated_diameter_min: number
      estimated_diameter_max: number
    }
  }
  close_approach_data: CloseApproachData[]
}
