import { MarketingRoute, marketingMetadata } from '@/marketing/route'
export const metadata = marketingMetadata('self-hosting')
export default function Page() { return <MarketingRoute path="self-hosting" /> }
