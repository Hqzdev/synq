import { MarketingRoute, marketingMetadata } from '@/marketing/route'
export const metadata = marketingMetadata('product/chat')
export default function Page() { return <MarketingRoute path="product/chat" /> }
