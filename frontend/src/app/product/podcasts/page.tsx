import { MarketingRoute, marketingMetadata } from '@/marketing/route'
export const metadata = marketingMetadata('product/podcasts')
export default function Page() { return <MarketingRoute path="product/podcasts" /> }
