import AuthWrapper from '@/components/AuthWrapper';

export default function DoctorClassificationsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AuthWrapper>{children}</AuthWrapper>;
}