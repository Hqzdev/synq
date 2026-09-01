import { RegistrationPanel } from '@/components/auth/RegistrationPanel'
import { ErrorBoundary } from '@/components/common/ErrorBoundary'

export default function RegisterPage() {
  return (
    <ErrorBoundary>
      <RegistrationPanel />
    </ErrorBoundary>
  )
}
