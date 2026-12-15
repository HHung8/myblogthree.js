import { Suspense, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Diorama from '../diorama'
import { TEXT, THEME } from '../diorama/config'
import { LINGO_URL, YOUTUBE_URL } from '../components/Navbar'

export default function About() {
  const navigate = useNavigate()
  const [hover, setHover] = useState<string | null>(null)
  // Context của router không đi vào bên trong Canvas, nên truyền hàm điều hướng qua props.
  const links = useMemo(() => ({
    blog: () => navigate('/'),
    youtube: () => window.open(YOUTUBE_URL, '_blank', 'noopener'),
    lingo: () => window.open(LINGO_URL, '_blank', 'noopener'),
    painting: () => navigate('/painting'),
  }), [navigate])

  return (
    <div className="relative h-[calc(100vh)] min-h-[480px]" style={{ background: THEME.pageBackground }}>
      <Suspense fallback={<p className="p-10 text-white/70">{TEXT.loading}</p>}>
        <Diorama links={links} onHover={setHover} />
      </Suspense>
      <p className="pointer-events-none absolute bottom-4 left-5 text-sm" style={{ color: THEME.hintText }} aria-live="polite">
        {hover ?? TEXT.hint}
      </p>
    </div>
  )
}
