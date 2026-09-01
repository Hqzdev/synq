import { MarketingRoute, marketingMetadata } from '@/marketing/route'
export const metadata = marketingMetadata('product/providers')
export default function Page() { return <MarketingRoute path="product/providers" /> }
