import ContactPage from '@/components/ContactPage';
import { pageMetadata } from '@/lib/metadata';
import { isContactConfigured } from '@/lib/server/contact';

export const metadata = pageMetadata({
  title: 'Contact Us',
  description: 'Send the FlixTor team a question, a correction or feedback.',
  path: '/contact',
  index: false,
});

export default function Page() {
  return <ContactPage available={isContactConfigured()} />;
}
