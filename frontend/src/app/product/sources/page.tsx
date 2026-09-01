import { MarketingRoute, marketingMetadata } from '@/marketing/route'
export const metadata = marketingMetadata('product/sources')
export default function Page() { return <MarketingRoute path="product/sources" /> }
