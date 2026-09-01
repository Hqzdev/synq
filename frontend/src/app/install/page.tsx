import { MarketingRoute, marketingMetadata } from '@/marketing/route'
export const metadata = marketingMetadata('install')
export default function Page() { return <MarketingRoute path="install" /> }
