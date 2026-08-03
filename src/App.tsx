import { StudioProvider, useStudio } from './state/StudioContext'
import { Landing } from './ui/Landing'
import { Studio } from './ui/Studio'
import { TypealongApp } from './ui/typealong/TypealongApp'

function Shell() {
  const { mode } = useStudio()
  if (mode === 'landing') return <Landing />
  if (mode === 'typealong') return <TypealongApp />
  // studio | practice | freeplay share the composer studio UI
  return <Studio />
}

export default function App() {
  return (
    <StudioProvider>
      <Shell />
    </StudioProvider>
  )
}
