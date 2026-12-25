import { createPersonPage } from '@/lib/server/person-page';

const { generateMetadata, Page } = createPersonPage('sound');

export { generateMetadata };
export default Page;

// Built on the first visit, then refreshed at most once a day.
export const revalidate = 86400;
export function generateStaticParams() {
  return [];
}
