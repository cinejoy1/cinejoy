import { createPersonPage } from '@/lib/server/person-page';

const { generateMetadata, Page } = createPersonPage('director');

export { generateMetadata };
export default Page;

// Built on the first visit, then refreshed at most once a week.
export const revalidate = 604800;
export function generateStaticParams() {
  return [];
}
