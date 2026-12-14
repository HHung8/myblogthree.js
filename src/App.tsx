import { Route, Routes } from 'react-router-dom'
import About from './pages/About'

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<About />} />
        </Routes>
      </main>
    </div>
  )
}
