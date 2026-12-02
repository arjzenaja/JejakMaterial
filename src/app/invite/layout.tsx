import { Metadata } from 'next';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Terima Undangan',
  robots: 'noindex,nofollow',
};

export default function InviteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
