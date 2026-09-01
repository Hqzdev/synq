import { MarketingRoute, marketingMetadata } from '@/marketing/route'
export const metadata = marketingMetadata('faq')
export default function Page() { return <MarketingRoute path="faq" /> }
