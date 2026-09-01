import { ApplicationProviders } from '@/components/providers/ApplicationProviders'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <ApplicationProviders>{children}</ApplicationProviders>
}
