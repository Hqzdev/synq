import { MarketingRoute, marketingMetadata } from '@/marketing/route'
export const metadata = marketingMetadata('developers/api')
export default function Page() { return <MarketingRoute path="developers/api" /> }
