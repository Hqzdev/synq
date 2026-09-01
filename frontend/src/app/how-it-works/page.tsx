import { MarketingRoute, marketingMetadata } from '@/marketing/route'
export const metadata = marketingMetadata('how-it-works')
export default function Page() { return <MarketingRoute path="how-it-works" /> }
