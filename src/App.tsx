import { StudioProvider, useStudio } from './state/StudioContext'
import { Landing } from './ui/Landing'
import { Studio } from './ui/Studio'

function Shell() {
  const { mode } = useStudio()
  if (mode === 'landing') return <Landing />
  return <Studio />
}

export default function App() {
  return (
    <StudioProvider>
      <Shell />
    </StudioProvider>
  )
}
