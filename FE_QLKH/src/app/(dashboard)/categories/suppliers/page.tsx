// src/app/(dashboard)/categories/suppliers/page.tsx
'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

import Header from '@/components/layout/Header';
import Sidebar from '@/components/layout/Sidebar';
import Pagination from '@/components/common/Pagination';
import { usePagination } from '@/hooks/usePagination';
import {
    getSuppliers,
    deleteSupplier,
    type Supplier,
} from '@/services/supplier.service';

export default function QuanLyNguonHang() {
    const router = useRouter();

    const [data, setData] = useState<Supplier[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [searchCode, setSearchCode] = useState('');
    const [searchName, setSearchName] = useState('');
    const [searchType, setSearchType] = useState('');
    const [searchPhone, setSearchPhone] = useState('');

    // load data từ BE
    useEffect(() => {
        (async () => {
            try {
                setLoading(true);
                setError(null);
                const list = await getSuppliers();
                setData(list);
            } catch (e) {
                const msg =
                    e instanceof Error
                        ? e.message
                        : 'Không tải được danh sách nguồn hàng';
                setError(msg);
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    // lọc
    const filtered = useMemo(
        () =>
            data.filter((s) => {
                const codeMatch = searchCode
                    ? (s.code ?? '').toLowerCase().includes(searchCode.toLowerCase())
                    : true;

                const nameMatch = searchName
                    ? s.name.toLowerCase().includes(searchName.toLowerCase())
                    : true;

                const typeMatch = searchType
                    ? (s.type ?? '').toLowerCase() === searchType.toLowerCase()
                    : true;

                const phoneMatch = searchPhone
                    ? (s.phone ?? '').includes(searchPhone)
                    : true;

                return codeMatch && nameMatch && typeMatch && phoneMatch;
            }),
        [data, searchCode, searchName, searchType, searchPhone],
    );

    // Use pagination hook
    const {
        currentData,
        currentPage,
        totalPages,
        paginationInfo,
        goToPage,
    } = usePagination(filtered, 10);

    const handleDelete = async (id: number, name: string) => {
        const ok = window.confirm(`Xóa nhà cung cấp "${name}"?`);
        if (!ok) return;

        try {
            await deleteSupplier(id);
            setData((prev) => prev.filter((s) => s.id !== id));
        } catch (e) {
            const msg =
                e instanceof Error ? e.message : 'Xóa nhà cung cấp thất bại';
            setError(msg);
        }
    };

    return (
        <div className="min-h-screen">
            <Header />
            <Sidebar />

            <main className="ml-[377px] mt-[113px] p-6 pr-12">
                {/* Filter Section */}
                <div className="bg-white rounded-lg shadow-lg p-4 mb-6">
                    {error && (
                        <div className="mb-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded px-4 py-2">
                            {error}
                        </div>
                    )}

                    <div className="flex items-end gap-4">
                        {/* Mã nguồn */}
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Mã nguồn
                            </label>
                            <input
                                type="text"
                                value={searchCode}
                                onChange={(e) => setSearchCode(e.target.value)}
                                className="w-full px-3 py-2 bg-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500 text-sm"
                                placeholder="Nhập mã nguồn"
                            />
                        </div>

                        {/* Tên nguồn */}
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Tên nguồn
                            </label>
                            <input
                                type="text"
                                value={searchName}
                                onChange={(e) => setSearchName(e.target.value)}
                                className="w-full px-3 py-2 bg-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500 text-sm"
                                placeholder="Nhập tên nguồn"
                            />
                        </div>

                        {/* Loại nguồn */}
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Loại nguồn
                            </label>
                            <div className="relative">
                                <select
                                    value={searchType}
                                    onChange={(e) => setSearchType(e.target.value)}
                                    className="w-full px-3 py-2 bg-gray-100 rounded-md appearance-none focus:outline-none focus:ring-2 focus:ring-cyan-500 text-sm"
                                >
                                    <option value="">Tất cả</option>
                                    <option value="Nhà cung cấp">Nhà cung cấp</option>
                                    <option value="Đại lý cấp 1">Đại lý cấp 1</option>
                                    <option value="Đại lý cấp 2">Đại lý cấp 2</option>
                                    <option value="NVBH">NVBH</option>
                                    <option value="Kho tổng">Kho tổng</option>
                                </select>
                                <svg
                                    className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none text-gray-500"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M19 9l-7 7-7-7"
                                    />
                                </svg>
                            </div>
                        </div>

                        {/* SĐT */}
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Số điện thoại
                            </label>
                            <input
                                type="text"
                                value={searchPhone}
                                onChange={(e) => setSearchPhone(e.target.value)}
                                className="w-full px-3 py-2 bg-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500 text-sm"
                                placeholder="Nhập SĐT"
                            />
                        </div>

                        {/* Buttons */}
                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => {
                                    setSearchCode('');
                                    setSearchName('');
                                    setSearchType('');
                                    setSearchPhone('');
                                }}
                                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-md transition-colors text-sm"
                            >
                                Xóa lọc
                            </button>

                            <button
                                type="button"
                                className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg transition-colors flex items-center gap-2 text-sm"
                                onClick={() => router.push('/categories/suppliers/create')}
                            >
                                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                                    <path
                                        d="M8 3V13M3 8H13"
                                        stroke="white"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                    />
                                </svg>
                                Thêm mới nguồn
                            </button>
                        </div>
                    </div>
                </div>

                {/* Table */}
                <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                    {loading ? (
                        <p className="p-4 text-sm text-gray-500">Đang tải dữ liệu...</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-cyan-600 text-white">
                                    <tr className="h-[48px]">
                                        <th className="px-4 text-center font-bold text-sm">STT</th>
                                        <th className="px-4 text-center font-bold text-sm">
                                            Tên nguồn
                                        </th>
                                        <th className="px-4 text-center font-bold text-sm">
                                            Loại nguồn
                                        </th>
                                        <th className="px-4 text-center font-bold text-sm">
                                            Mã nguồn
                                        </th>
                                        <th className="px-4 text-center font-bold text-sm">
                                            Số điện thoại
                                        </th>
                                        <th className="px-4 text-center font-bold text-sm">
                                            Địa chỉ
                                        </th>
                                        <th className="px-4 text-center font-bold text-sm">
                                            Thao tác
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {currentData.map((supplier, index) => (
                                        <tr
                                            key={supplier.id}
                                            className="border-b border-gray-200 hover:bg-gray-50 transition-colors h-[48px]"
                                        >
                                            <td className="px-4 text-center text-sm">
                                                {paginationInfo.startIndex + index + 1}
                                            </td>
                                            <td className="px-4 text-center text-sm">
                                                {supplier.name}
                                            </td>
                                            <td className="px-4 text-center text-sm">
                                                {supplier.type ?? '-'}
                                            </td>
                                            <td className="px-4 text-center text-sm">
                                                {supplier.code ?? '-'}
                                            </td>
                                            <td className="px-4 text-center text-sm">
                                                {supplier.phone ?? '-'}
                                            </td>
                                            <td className="px-4 text-center text-sm">
                                                {supplier.address ?? '-'}
                                            </td>
                                            <td className="px-4">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            router.push(
                                                                `/categories/suppliers/detail/${supplier.id}`,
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
                                                                `/categories/suppliers/edit/${supplier.id}`,
                                                            )
                                                        }
                                                        className="px-3 py-1 text-xs rounded bg-amber-100 text-amber-600 hover:bg-amber-200 transition-colors"
                                                    >
                                                        Sửa
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleDelete(supplier.id, supplier.name)
                                                        }
                                                        className="px-3 py-1 text-xs rounded bg-red-100 text-red-600 hover:bg-red-200 transition-colors"
                                                    >
                                                        Xóa
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {filtered.length === 0 && !loading && (
                                        <tr>
                                            <td
                                                colSpan={7}
                                                className="px-4 py-4 text-center text-sm text-gray-500"
                                            >
                                                Không có dữ liệu
                                            </td>
                                        </tr>
                                    )}
                                </tbody>

                            </table>

                            {/* Pagination */}
                            <Pagination
                                currentPage={currentPage}
                                totalPages={totalPages}
                                totalItems={filtered.length}
                                itemsPerPage={10}
                                onPageChange={goToPage}
                            />

                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
