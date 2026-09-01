import { MarketingRoute, marketingMetadata } from '@/marketing/route'
export const metadata = marketingMetadata('product/notebooks')
export default function Page() { return <MarketingRoute path="product/notebooks" /> }
