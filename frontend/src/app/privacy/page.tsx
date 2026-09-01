import { MarketingRoute, marketingMetadata } from '@/marketing/route'
export const metadata = marketingMetadata('privacy')
export default function Page() { return <MarketingRoute path="privacy" /> }
