'use client';

import Dashboard from '@/components/Dashboard';

export default function Home() {
  return <Dashboard onRequireAuth={() => alert('登录功能即将上线')} />;
}
