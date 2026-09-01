import { MarketingRoute, marketingMetadata } from '@/marketing/route'
export const metadata = marketingMetadata('open-source')
export default function Page() { return <MarketingRoute path="open-source" /> }
