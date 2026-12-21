import { useCallback, useEffect, useMemo, useState } from 'react'
import { Cloud, CloudRain, MapPin, Navigation, RefreshCw, Search, Sun, Umbrella, Wind } from 'lucide-react'

type Place = { name: string; admin1?: string; country?: string; latitude: number; longitude: number }
type Weather = { temperature: number; probability: number; code: number; wind: number; updated: Date }
type Mood = { name: string; message: string; filter: string; color: string; accent: string; emoji: string }

const moods: { min: number; mood: Mood }[] = [
  { min: 0, mood: { name: 'Está tranquila', message: 'Parece que hoy no hace falta paraguas.', filter: 'none', color: '#2877c7', accent: '#dceeff', emoji: '☀️' } },
  { min: 21, mood: { name: 'Se está poniendo sensible', message: 'Hay algo de inestabilidad en el aire.', filter: 'hue-rotate(-165deg) saturate(.9)', color: '#b58a32', accent: '#fff1c9', emoji: '🌤️' } },
  { min: 41, mood: { name: 'Tiene sus dudas', message: 'Mejor estar atentos al cielo.', filter: 'hue-rotate(55deg) saturate(.9)', color: '#9270bd', accent: '#eee5fa', emoji: '🌥️' } },
  { min: 61, mood: { name: 'Se viene la lluvia', message: 'Yo iría buscando el paraguas.', filter: 'hue-rotate(115deg) saturate(1.05)', color: '#d36c91', accent: '#fbe4ed', emoji: '🌧️' } },
  { min: 81, mood: { name: '¡Lluvia casi segura!', message: 'No salgas sin paraguas.', filter: 'hue-rotate(145deg) saturate(1.15)', color: '#d65358', accent: '#ffe5e3', emoji: '🌧️' } },
]

const initialPlace: Place = { name: 'Rosario', admin1: 'Santa Fe', country: 'Argentina', latitude: -32.9468, longitude: -60.6393 }

function getMood(probability: number) {
  return [...moods].reverse().find((item) => probability >= item.min)?.mood ?? moods[0].mood
}

function weatherDescription(code: number) {
  if (code === 0) return 'Despejado'
  if ([1, 2].includes(code)) return 'Parcialmente nublado'
  if (code === 3) return 'Nublado'
  if ([45, 48].includes(code)) return 'Neblina'
  if ([51, 53, 55, 56, 57].includes(code)) return 'Llovizna'
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return 'Lluvia'
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'Nieve'
  if ([95, 96, 99].includes(code)) return 'Tormenta'
  return 'Condiciones variables'
}

export default function App() {
  const [place, setPlace] = useState<Place>(initialPlace)
  const [weather, setWeather] = useState<Weather | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Place[]>([])
  const [searching, setSearching] = useState(false)
  const [showSearch, setShowSearch] = useState(false)
  const [lastUpdated, setLastUpdated] = useState('')

  const mood = useMemo(() => getMood(weather?.probability ?? 10), [weather])

  const loadWeather = useCallback(async (target: Place) => {
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams({
        latitude: String(target.latitude), longitude: String(target.longitude),
        current: 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m',
        hourly: 'precipitation_probability,temperature_2m', forecast_days: '2', timezone: 'auto',
      })
      const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`)
      if (!response.ok) throw new Error('No pudimos consultar el pronóstico. Intentá nuevamente.')
      const data = await response.json()
      const now = new Date(data.current.time).getTime()
      const upcoming: number[] = data.hourly.time
        .map((time: string, index: number) => ({ time: new Date(time).getTime(), value: data.hourly.precipitation_probability[index] ?? 0 }))
        .filter((item: { time: number }) => item.time >= now && item.time <= now + 6 * 60 * 60 * 1000)
        .map((item: { value: number }) => item.value)
      const probability = upcoming.length ? Math.max(...upcoming) : (data.current.precipitation > 0 ? 100 : 0)
      setWeather({ temperature: Math.round(data.current.temperature_2m), probability, code: data.current.weather_code, wind: Math.round(data.current.wind_speed_10m), updated: new Date() })
      setLastUpdated(new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ocurrió un error al consultar el clima.')
    } finally { setLoading(false) }
  }, [])

  useEffect(() => { void loadWeather(place) }, [place, loadWeather])


  const detectLocation = () => {
    setError('')
    if (!navigator.geolocation) { setError('Tu navegador no permite detectar la ubicación. Podés buscar una ciudad.'); return }
    setLoading(true)
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      try {
        const url = `https://geocoding-api.open-meteo.com/v1/reverse?latitude=${coords.latitude}&longitude=${coords.longitude}&language=es&format=json`
        const response = await fetch(url)
        const data = await response.json()
        const result = data.results?.[0]
        setPlace({ name: result?.name ?? 'Mi ubicación', admin1: result?.admin1, country: result?.country, latitude: coords.latitude, longitude: coords.longitude })
      } catch { setPlace({ name: 'Mi ubicación', latitude: coords.latitude, longitude: coords.longitude }) }
    }, () => { setLoading(false); setError('No pudimos acceder a tu ubicación. Revisá los permisos o buscá una ciudad.') }, { enableHighAccuracy: false, timeout: 10000 })
  }

  const searchCity = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!query.trim()) return
    setSearching(true); setResults([])
    try {
      const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=6&language=es&format=json`)
      const data = await response.json()
      setResults((data.results ?? []).map((item: any) => ({ name: item.name, admin1: item.admin1, country: item.country, latitude: item.latitude, longitude: item.longitude })))
    } catch { setError('No pudimos buscar esa ciudad.') }
    finally { setSearching(false) }
  }

  const choosePlace = (item: Place) => { setPlace(item); setShowSearch(false); setQuery(''); setResults([]) }
  const locationLabel = [place.name, place.admin1].filter(Boolean).join(', ')

  return (
    <main className="page-shell">
      <div className="ambient ambient-one" /><div className="ambient ambient-two" />
      <section className="app-card" style={{ '--mood-color': mood.color, '--mood-accent': mood.accent } as React.CSSProperties}>
        <header className="topbar">
          <div className="brand"><span className="brand-mark">✦</span><span>Mi Virgencita</span></div>
          <button className="location-button" onClick={() => setShowSearch((value) => !value)} aria-label="Cambiar ciudad"><MapPin size={17} /><span>{place.name}</span><span className="chevron">⌄</span></button>
        </header>

        {showSearch && <div className="search-panel">
          <form onSubmit={searchCity} className="search-form"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar ciudad..." aria-label="Buscar ciudad" /><button type="submit" disabled={searching}>{searching ? '...' : 'Buscar'}</button></form>
          {results.map((item, index) => <button className="result-item" key={`${item.name}-${index}`} onClick={() => choosePlace(item)}><MapPin size={15} /><span>{item.name}{item.admin1 ? `, ${item.admin1}` : ''}{item.country ? ` · ${item.country}` : ''}</span></button>)}
          <button className="detect-link" onClick={detectLocation}><Navigation size={14} /> Usar mi ubicación actual</button>
        </div>}

        <div className={`statue-stage mood-${Math.floor((weather?.probability ?? 10) / 21)}`}>
          <div className="halo" />
          <img className="virgin-image" src="/virgencita.jpg" alt="Virgencita meteorológica de plástico translúcido" style={{ filter: mood.filter }} />
          <div className="stage-glow" />
        </div>

        <div className="mood-copy" aria-live="polite"><div className="mood-emoji">{mood.emoji}</div><h1>{loading && !weather ? 'Consultando el cielo…' : mood.name}</h1><p>{mood.message}</p></div>

        <div className="weather-summary">
          <div className="temperature"><strong>{weather ? `${weather.temperature}°` : '--°'}</strong><span>{weather ? weatherDescription(weather.code) : 'Cargando clima'}</span></div>
          <div className="summary-divider" />
          <div className="rain-probability"><div className="rain-icon">{weather && weather.probability >= 61 ? <CloudRain size={30} /> : weather && weather.probability >= 21 ? <Cloud size={30} /> : <Sun size={30} />}</div><div><span>Prob. de lluvia</span><strong>{weather ? `${weather.probability}%` : '--%'}</strong></div></div>
        </div>

        <div className="progress-track" role="progressbar" aria-label="Probabilidad de lluvia" aria-valuenow={weather?.probability ?? 0} aria-valuemin={0} aria-valuemax={100}><div className="progress-fill" style={{ width: `${weather?.probability ?? 0}%` }} /></div>
        <div className="details-row"><span><Wind size={15} /> Viento {weather ? `${weather.wind} km/h` : '--'}</span><span>Próximas 6 horas</span></div>
        <div className="footer-note"><Umbrella size={25} /><div><strong>{weather && weather.probability >= 41 ? 'No te olvides el paraguas.' : 'Que tengas un lindo día.'}</strong><span>{weather ? `Actualizado a las ${lastUpdated}` : 'Esperando datos meteorológicos'}</span></div><button className="refresh-button" onClick={() => void loadWeather(place)} disabled={loading} aria-label="Actualizar clima"><RefreshCw size={17} className={loading ? 'spin' : ''} /></button></div>
        {error && <div className="error-message">{error}</div>}


        <div className="bottom-actions"><button onClick={detectLocation}><Navigation size={14} /> Detectar mi ubicación</button><span>Pronóstico: Open-Meteo</span></div>
      </section>
      <p className="disclaimer">Un pequeño pronóstico para mirar el cielo con otros ojos. La información es orientativa y puede variar según las condiciones meteorológicas.</p>
    </main>
  )
}
