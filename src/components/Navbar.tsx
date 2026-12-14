import { Link, NavLink } from 'react-router-dom'

export const YOUTUBE_URL = 'https://www.youtube.com/@with_nhhung'
export const LINGO_URL = 'https://lingoodaily.vercel.app/ja'

const cls = ({ isActive }: { isActive: boolean }) =>
  `transition-colors hover:text-mint ${isActive ? 'text-mint' : ''}`
const ext = 'transition-colors hover:text-mint'

export default function Navbar() {
  return (
    <header className="bg-bg">
      <nav className="mx-auto max-w-[1000px] flex items-center justify-between px-5 py-5 border-b border-white/10 text-[15px] font-medium">
        <Link to="/" className="font-bold">Withhhung</Link>
        <div className="flex items-center gap-5">
          <NavLink to="/" end className={cls}>Home</NavLink>
          <NavLink to="/about" className={cls}>About Me</NavLink>
          <a href={YOUTUBE_URL} target="_blank" rel="noopener noreferrer" className={ext}>YouTube</a>
          <a href={LINGO_URL} target="_blank" rel="noopener noreferrer" className={ext}>Lingo App</a>
        </div>
      </nav>
    </header>
  )
}
