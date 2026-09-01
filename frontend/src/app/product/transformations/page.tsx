import { MarketingRoute, marketingMetadata } from '@/marketing/route'
export const metadata = marketingMetadata('product/transformations')
export default function Page() { return <MarketingRoute path="product/transformations" /> }
