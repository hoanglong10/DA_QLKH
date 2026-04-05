// src/app/(dashboard)/dashboard/products/page.tsx
'use client';

import {
  useState,
  useEffect,
  type SyntheticEvent,
} from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/layout/Header';
import Sidebar from '@/components/layout/Sidebar';
import { getProducts, deleteProduct } from '@/services/product.service';
import type { Product } from '@/types/product';

// 👇 import thêm supplier
import {
  getSuppliers,
  type Supplier,
} from '@/services/supplier.service';

const API_BASE_URL = 'http://localhost:8080';

function formatPrice(value: Product['unitPrice']) {
  const num = Number(value ?? 0);
  return new Intl.NumberFormat('vi-VN').format(num);
}

// Build full URL from relative path
function buildImageUrl(path: string | null | undefined): string | null {
  if (!path) return null;

  // đã là full URL
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }

  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${cleanPath}`;
}

type SortKey = 'name' | 'code' | 'unitPrice';
type SortDirection = 'asc' | 'desc';

export default function ProductsPage() {
  const router = useRouter();

  const [data, setData] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]); // 👈 thêm state NCC
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // search state
  const [searchCode, setSearchCode] = useState('');
  const [searchName, setSearchName] = useState('');

  // sort state
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  // pagination state (client-side)
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // ===========================
  // LOAD DATA (products + suppliers)
  // ===========================
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        setError(null);

        // 👇 gọi song song 2 API
        const [productList, supplierList] = await Promise.all([
          getProducts(),
          getSuppliers(),
        ]);

        setData(productList);
        setSuppliers(supplierList);
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : 'Lỗi tải dữ liệu hàng hóa / nguồn hàng';
        setError(message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // ===========================
  // FILTER + SORT + PAGINATION
  // ===========================
  const handleSearchClick = () => {
    setCurrentPage(1);
  };

  const handleResetFilter = () => {
    setSearchCode('');
    setSearchName('');
    setCurrentPage(1);
  };

  const handleSort = (key: SortKey) => {
    setCurrentPage(1);
    setSortKey((prevKey) => {
      if (prevKey === key) {
        // toggle asc/desc nếu click lại cùng cột
        setSortDirection((prevDir) => (prevDir === 'asc' ? 'desc' : 'asc'));
        return prevKey;
      }
      setSortDirection('asc');
      return key;
    });
  };

  const filtered = data.filter((p) => {
    const codeMatch = searchCode.trim()
      ? p.code.toLowerCase().includes(searchCode.trim().toLowerCase())
      : true;

    const nameMatch = searchName.trim()
      ? p.name.toLowerCase().includes(searchName.trim().toLowerCase())
      : true;

    return codeMatch && nameMatch;
  });

  const sorted = [...filtered].sort((a, b) => {
    let aValue: string | number | null = null;
    let bValue: string | number | null = null;

    if (sortKey === 'name') {
      aValue = a.name;
      bValue = b.name;
    } else if (sortKey === 'code') {
      aValue = a.code;
      bValue = b.code;
    } else {
      aValue = a.unitPrice ?? 0;
      bValue = b.unitPrice ?? 0;
    }

    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
    }

    const aStr = String(aValue);
    const bStr = String(bValue);
    const cmp = aStr.localeCompare(bStr, 'vi');
    return sortDirection === 'asc' ? cmp : -cmp;
  });

  const totalItems = sorted.length;
  const totalPages = totalItems === 0 ? 1 : Math.ceil(totalItems / pageSize);

  const currentPageSafe =
    currentPage > totalPages ? totalPages : currentPage;

  const startIndex = (currentPageSafe - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const pageItems = sorted.slice(startIndex, endIndex);

  const handlePrevPage = () => {
    setCurrentPage((prev) => (prev > 1 ? prev - 1 : prev));
  };

  const handleNextPage = () => {
    setCurrentPage((prev) =>
      prev < totalPages ? prev + 1 : prev,
    );
  };

  // ===========================
  // DELETE
  // ===========================
  const handleDelete = async (id: number, name: string) => {
    const ok = window.confirm(
      `Bạn có chắc chắn muốn xóa hàng hóa "${name}" không?`,
    );
    if (!ok) return;

    try {
      await deleteProduct(id);
      setData((prev) => prev.filter((p) => p.id !== id));
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Xóa hàng hóa thất bại';
      setError(message);
    }
  };

  // ===========================
  // RENDER
  // ===========================
  const renderSortIcon = (key: SortKey) => {
    if (sortKey !== key) return null;
    return sortDirection === 'asc' ? '▲' : '▼';
  };

  return (
    <div className="min-h-screen">
      <Header />
      <Sidebar />

      <main className="ml-[377px] mt-[113px] p-6 pr-12">
        {/* Filter Section */}
        <div className="bg-white rounded-lg shadow-lg p-4 mb-6">
          <div className="flex items-end gap-4">
            {/* Mã hàng hóa */}
            <div className="flex-1">
              <label
                htmlFor="productCode"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Mã hàng hóa
              </label>
              <input
                id="productCode"
                type="text"
                className="w-full px-3 py-2 bg-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500 text-sm"
                placeholder="Nhập mã hàng hóa"
                value={searchCode}
                onChange={(e) => setSearchCode(e.target.value)}
              />
            </div>

            {/* Tên hàng hóa */}
            <div className="flex-1">
              <label
                htmlFor="productName"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Tên hàng hóa
              </label>
              <input
                id="productName"
                type="text"
                className="w-full px-3 py-2 bg-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500 text-sm"
                placeholder="Nhập tên hàng hóa"
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
              />
            </div>

            {/* Từ ngày */}
            <div className="flex-1">
              <label
                htmlFor="fromDate"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Từ ngày
              </label>
              <input
                id="fromDate"
                type="date"
                className="w-full px-3 py-2 bg-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500 text-sm"
              />
            </div>

            {/* Đến ngày */}
            <div className="flex-1">
              <label
                htmlFor="toDate"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Đến ngày
              </label>
              <input
                id="toDate"
                type="date"
                className="w-full px-3 py-2 bg-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500 text-sm"
              />
            </div>

            {/* Buttons */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleResetFilter}
                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-md transition-colors text-sm"
              >
                Xóa lọc
              </button>

              <button
                type="button"
                onClick={() => router.push('/dashboard/products/create')}
                className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg transition-colors flex items-center gap-2 text-sm"
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M8 3V13M3 8H13"
                    stroke="white"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
                Thêm hàng hóa
              </button>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {loading ? (
            <p className="p-4 text-sm text-gray-500">Đang tải dữ liệu...</p>
          ) : error ? (
            <p className="p-4 text-sm text-red-600">{error}</p>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-cyan-600 text-white">
                    <tr className="h-[48px]">
                      <th className="px-4 text-center font-bold text-sm">
                        STT
                      </th>
                      <th className="px-4 text-center font-bold text-sm">
                        Hình ảnh
                      </th>
                      <th
                        className="px-4 text-center font-bold text-sm cursor-pointer select-none"
                        onClick={() => handleSort('name')}
                      >
                        Tên hàng {renderSortIcon('name')}
                      </th>
                      <th
                        className="px-4 text-center font-bold text-sm cursor-pointer select-none"
                        onClick={() => handleSort('code')}
                      >
                        Mã hàng {renderSortIcon('code')}
                      </th>
                      <th className="px-4 text-center font-bold text-sm">
                        Nhóm hàng
                      </th>
                      {/* 👇 cột mới: Nguồn hàng */}
                      <th className="px-4 text-center font-bold text-sm">
                        Nguồn hàng
                      </th>
                      <th className="px-4 text-center font-bold text-sm">
                        Đơn vị tính
                      </th>
                      <th className="px-4 text-center font-bold text-sm">
                        Tồn kho
                      </th>
                      <th
                        className="px-4 text-center font-bold text-sm cursor-pointer select-none"
                        onClick={() => handleSort('unitPrice')}
                      >
                        Đơn giá {renderSortIcon('unitPrice')}
                      </th>
                      <th className="px-4 text-center font-bold text-sm">
                        Thao tác
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {pageItems.map((product, index) => {
                      const imageUrl = buildImageUrl(product.image);

                      // 👇 map supplierId -> tên nguồn
                      const supplierName =
                        suppliers.find(
                          (s) => s.id === (product as Product).supplierId,
                        )?.name ?? '-';

                      return (
                        <tr
                          key={product.id}
                          className="border-b border-gray-200 hover:bg-gray-50 transition-colors h-[48px]"
                        >
                          <td className="px-4 text-center text-sm">
                            {startIndex + index + 1}
                          </td>
                          <td className="px-4 text-center">
                            {imageUrl ? (
                              <img
                                src={imageUrl}
                                alt={product.name}
                                className="h-10 w-10 object-cover rounded mx-auto"
                                onError={(
                                  e: SyntheticEvent<HTMLImageElement>,
                                ) => {
                                  const target = e.currentTarget;
                                  target.src =
                                    'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="40" height="40"%3E%3Crect fill="%23ddd" width="40" height="40"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23999" font-size="10"%3ENo%3C/text%3E%3C/svg%3E';
                                }}
                              />
                            ) : (
                              <div className="h-10 w-10 bg-gray-200 rounded mx-auto flex items-center justify-center text-gray-400 text-xs">
                                N/A
                              </div>
                            )}
                          </td>
                          <td className="px-4 text-center text-sm">
                            {product.name}
                          </td>
                          <td className="px-4 text-center text-sm">
                            {product.code}
                          </td>
                          <td className="px-4 text-center text-sm">
                            {product.categoryName ?? '-'}
                          </td>
                          {/* 👇 hiển thị tên nguồn hàng */}
                          <td className="px-4 text-center text-sm">
                            {supplierName}
                          </td>
                          <td className="px-4 text-center text-sm">Cái</td>
                          <td className="px-4 text-center text-sm font-semibold">
                            {product.quantity ?? 0}
                          </td>
                          <td className="px-4 text-center text-sm">
                            {formatPrice(product.unitPrice)}
                          </td>
                          <td className="px-4">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  router.push(
                                    `/dashboard/products/detail/${product.id}`,
                                  )
                                }
                                className="px-3 py-1 text-xs rounded bg-cyan-100 text-cyan-700 hover:bg-cyan-200 transition-colors"
                              >
                                Xem
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  router.push(
                                    `/dashboard/products/edit/${product.id}`,
                                  )
                                }
                                className="px-3 py-1 text-xs rounded bg-amber-100 text-amber-600 hover:bg-amber-200 transition-colors"
                              >
                                Sửa
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleDelete(product.id, product.name)
                                }
                                className="px-3 py-1 text-xs rounded bg-red-100 text-red-600 hover:bg-red-200 transition-colors"
                              >
                                Xóa
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {pageItems.length === 0 && (
                      <tr>
                        <td
                          colSpan={10} // 👈 10 cột (thêm cột Tồn kho)
                          className="px-4 py-4 text-center text-sm text-gray-500"
                        >
                          Không có dữ liệu
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 text-sm">
                <div>
                  Hiển thị{' '}
                  {totalItems === 0 ? 0 : startIndex + 1}{' '}
                  -{' '}
                  {endIndex > totalItems ? totalItems : endIndex}{' '}
                  / {totalItems} bản ghi
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrevPage}
                    disabled={currentPageSafe <= 1}
                    className="px-3 py-1 border rounded disabled:opacity-50"
                  >
                    Trước
                  </button>
                  <span>
                    Trang {currentPageSafe} / {totalPages}
                  </span>
                  <button
                    type="button"
                    onClick={handleNextPage}
                    disabled={currentPageSafe >= totalPages}
                    className="px-3 py-1 border rounded disabled:opacity-50"
                  >
                    Sau
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
