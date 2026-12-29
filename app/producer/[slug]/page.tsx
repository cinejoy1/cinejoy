import { createPersonPage } from '@/lib/server/person-page';

const { generateMetadata, Page } = createPersonPage('producer');

export { generateMetadata };
export default Page;

// Built on the first visit, then refreshed at most every 14 days.
export const revalidate = 1209600;
export function generateStaticParams() {
  return [];
}
