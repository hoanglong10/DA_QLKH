'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  // ⭐ Sửa lỗi ESLint bằng lazy initializer
  const [expandedMenus, setExpandedMenus] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    const saved = localStorage.getItem('expandedMenus');
    return saved ? JSON.parse(saved) : [];
  });

  const toggleMenu = (menu: string) => {
    setExpandedMenus(prev => {
      const updated = prev.includes(menu)
        ? prev.filter(m => m !== menu)
        : [...prev, menu];

      if (typeof window !== 'undefined') {
        localStorage.setItem('expandedMenus', JSON.stringify(updated));
      }
      return updated;
    });
  };

  return (
    <aside className="fixed top-16 left-0 w-60 h-[calc(100vh-64px)] bg-white border-r border-gray-200 shadow-sm p-3 overflow-y-auto">

      {/* User - Click to go to Profile */}
      <div 
        onClick={() => router.push('/profile')}
        className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 border border-gray-200 cursor-pointer hover:bg-gray-100 hover:border-cyan-300 transition-colors"
      >
        <div className="w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold">
          A
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-800 truncate">A</p>
          <p className="text-xs text-gray-500">Quản lý kho</p>
        </div>
      </div>

      <nav className="mt-4 space-y-1">

        {/* Dashboard */}
        <Link
          href="/dashboard"
          className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition 
            ${pathname === '/dashboard'
              ? 'bg-blue-600 text-white'
              : 'text-gray-700 hover:bg-gray-100'
            }`}
        >
          <span className="text-lg">📊</span>
          Tổng quan
        </Link>

        {/* NCC */}
        <div>
          <button
            onClick={() => toggleMenu('ncc')}
            className="flex items-center justify-between w-full px-3 py-2 rounded-lg hover:bg-gray-100 text-gray-700 text-sm"
          >
            <span className="flex items-center gap-3">
              <span className="text-lg">🏭</span>
              Nhà cung cấp
            </span>
            <span className={`transition-transform text-xs ${expandedMenus.includes('ncc') ? 'rotate-180' : ''}`}>
              ▼
            </span>
          </button>

          {expandedMenus.includes('ncc') && (
            <div className="ml-4 mt-1 space-y-1 text-sm">
              <Link
                href="/dashboard/products/export/export-receipts"
                className={`block px-2 py-1 rounded hover:bg-gray-100 
                  ${pathname.includes('/export-receipts') ? 'text-blue-600 font-medium' : 'text-gray-700'}`}
              >
                Phiếu xuất kho
              </Link>

              <Link
                href="/dashboard/products/import/import-receipts"
                className={`block px-2 py-1 rounded hover:bg-gray-100 
                  ${pathname.includes('/import-receipts') ? 'text-blue-600 font-medium' : 'text-gray-700'}`}
              >
                Phiếu nhập kho
              </Link>
            </div>
          )}
        </div>

        {/* Nội bộ */}
        <div>
          <button
            onClick={() => toggleMenu('internal')}
            className="flex items-center justify-between w-full px-3 py-2 rounded-lg hover:bg-gray-100 text-gray-700 text-sm"
          >
            <span className="flex items-center gap-3">
              <span className="text-lg">🔄</span>
              Nội bộ
            </span>
            <span className={`transition-transform text-xs ${expandedMenus.includes('internal') ? 'rotate-180' : ''}`}>
              ▼
            </span>
          </button>

          {expandedMenus.includes('internal') && (
            <div className="ml-4 mt-1 space-y-1 text-sm">
              <Link
                href="/orders/export/export-orders"
                className={`block px-2 py-1 rounded hover:bg-gray-100 
                  ${pathname.includes('/export-orders') ? 'text-blue-600 font-medium' : 'text-gray-700'}`}
              >
                Lệnh xuất kho
              </Link>

              <Link
                href="/orders/import/import-orders"
                className={`block px-2 py-1 rounded hover:bg-gray-100 
                  ${pathname.includes('/import-orders') ? 'text-blue-600 font-medium' : 'text-gray-700'}`}
              >
                Lệnh nhập kho
              </Link>
            </div>
          )}
        </div>

        {/* Nhân viên bán hàng */}
        <div>
          <button
            onClick={() => toggleMenu('staff')}
            className="flex items-center justify-between w-full px-3 py-2 rounded-lg hover:bg-gray-100 text-gray-700 text-sm"
          >
            <span className="flex items-center gap-3">
              <span className="text-lg">👥</span>
              Nhân viên bán hàng
            </span>
            <span className={`transition-transform text-xs ${expandedMenus.includes('staff') ? 'rotate-180' : ''}`}>
              ▼
            </span>
          </button>

          {expandedMenus.includes('staff') && (
            <div className="ml-4 mt-1 space-y-1 text-sm">
              <Link
                href="/dashboard/products/import-nvbh/import-nvbh-receipts"
                className={`block px-2 py-1 rounded hover:bg-gray-100 
                  ${pathname.includes('/import-nvbh') ? 'text-blue-600 font-medium' : 'text-gray-700'}`}
              >
                Phiếu nhập NVBH
              </Link>

              <Link
                href="/dashboard/products/export-nvbh/export-nvbh-receipts"
                className={`block px-2 py-1 rounded hover:bg-gray-100 
                  ${pathname.includes('/export-nvbh') ? 'text-blue-600 font-medium' : 'text-gray-700'}`}
              >
                Phiếu xuất NVBH
              </Link>
            </div>
          )}
        </div>

        {/* Kiểm kê kho */}
        <Link
          href="/inventory/inventory-checks"
          className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition 
            ${pathname.includes('/inventory')
              ? 'bg-blue-600 text-white'
              : 'text-gray-700 hover:bg-gray-100'
            }`}
        >
          <span className="text-lg">📋</span>
          Kiểm kê kho
        </Link>

        {/* Báo cáo */}
        <div>
          <button
            onClick={() => toggleMenu('reports')}
            className="flex items-center justify-between w-full px-3 py-2 rounded-lg hover:bg-gray-100 text-gray-700 text-sm"
          >
            <span className="flex items-center gap-3">
              <span className="text-lg">📈</span>
              Báo cáo
            </span>
            <span className={`transition-transform text-xs ${expandedMenus.includes('reports') ? 'rotate-180' : ''}`}>
              ▼
            </span>
          </button>

          {expandedMenus.includes('reports') && (
            <div className="ml-4 mt-1 space-y-1 text-sm">
              <Link href="/reports/import-report" className="block px-2 py-1 rounded hover:bg-gray-100 text-gray-700">
                Báo cáo nhập kho
              </Link>

              <Link href="/reports/export-report" className="block px-2 py-1 rounded hover:bg-gray-100 text-gray-700">
                Báo cáo xuất kho
              </Link>

              <Link href="/reports/inventory-report" className="block px-2 py-1 rounded hover:bg-gray-100 text-gray-700">
                Báo cáo tồn kho
              </Link>
            </div>
          )}
        </div>

        {/* Trợ lý AI */}
        <Link
          href="/ai"
          className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition 
            ${pathname === '/ai'
              ? 'bg-purple-600 text-white'
              : 'text-gray-700 hover:bg-gray-100'
            }`}
        >
          <span className="text-lg">🤖</span>
          Trợ lý AI
        </Link>

        {/* Danh mục */}
        <div>
          <button
            onClick={() => toggleMenu('categories')}
            className="flex items-center justify-between w-full px-3 py-2 rounded-lg hover:bg-gray-100 text-gray-700 text-sm"
          >
            <span className="flex items-center gap-3">
              <span className="text-lg">📦</span>
              Danh mục
            </span>
            <span className={`transition-transform text-xs ${expandedMenus.includes('categories') ? 'rotate-180' : ''}`}>
              ▼
            </span>
          </button>

          {expandedMenus.includes('categories') && (
            <div className="ml-4 mt-1 space-y-1 text-sm">

              <Link href="/categories/suppliers" className="block px-2 py-1 rounded hover:bg-gray-100 text-gray-700">
                Nguồn hàng
              </Link>

              <Link href="/dashboard/products" className="block px-2 py-1 rounded hover:bg-gray-100 text-gray-700">
                Hàng hóa
              </Link>

              <Link href="/categories/categories" className="block px-2 py-1 rounded hover:bg-gray-100 text-gray-700">
                Danh mục
              </Link>

              <Link href="/categories/units" className="block px-2 py-1 rounded hover:bg-gray-100 text-gray-700">
                Đơn vị tính
              </Link>

            </div>
          )}
        </div>

      </nav>
    </aside>
  );
}
