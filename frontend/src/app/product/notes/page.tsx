import { MarketingRoute, marketingMetadata } from '@/marketing/route'
export const metadata = marketingMetadata('product/notes')
export default function Page() { return <MarketingRoute path="product/notes" /> }
