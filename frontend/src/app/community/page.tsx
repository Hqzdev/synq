import { MarketingRoute, marketingMetadata } from '@/marketing/route'
export const metadata = marketingMetadata('community')
export default function Page() { return <MarketingRoute path="community" /> }
