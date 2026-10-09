import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/portal-login')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/portal-login"!</div>
}
