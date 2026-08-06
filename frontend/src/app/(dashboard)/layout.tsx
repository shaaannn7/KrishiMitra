import React from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return <DashboardLayout>{children}</DashboardLayout>;
}
export const metadata = {
  title: 'KrishiMitra - Farmer Dashboard',
  description: 'Manage your farm, check weather, view mandi prices, list products, and get expert help.',
};
