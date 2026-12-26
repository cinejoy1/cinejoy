import ContactForm from '@/components/contact/ContactForm';
import PageHeader from '@/components/ui/PageHeader';
import { pageMetadata } from '@/lib/metadata';
import { isContactConfigured } from '@/lib/server/contact';

export const metadata = pageMetadata({
  title: 'Contact Us',
  description: 'Send the Cinejoy team a question, a correction or feedback.',
  path: '/contact',
  index: false,
});

export default function Page() {
  return (
    <div className="wrap">
      <div className="mx-auto max-w-2xl">
        <PageHeader title="Contact" text="Have a question, a correction or feedback? Send us a message." crumbs={[{ label: 'Contact' }]} />
        <ContactForm available={isContactConfigured()} />
      </div>
    </div>
  );
}
