import type { Metadata } from 'next';
import InstagramFeed from '@/components/InstagramFeed';
import { PageHeader } from '@/components/layout/PageHeader';
import { PageShell } from '@/components/layout/PageShell';

export const metadata: Metadata = {
  title: 'Instagram Posts | RummerLab',
  description: 'Latest Instagram updates and posts from the RummerLab team',
  alternates: { canonical: '/posts' },
};

export default function PostsPage() {
  return (
    <PageShell>
      <PageHeader
        title="Instagram"
        subtitle="Stay up to date with our latest research, fieldwork, and lab activities"
      />
      <InstagramFeed limit={99} />
    </PageShell>
  );
}
