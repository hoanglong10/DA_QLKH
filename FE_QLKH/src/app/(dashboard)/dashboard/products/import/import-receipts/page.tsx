'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/layout/Header';
import Sidebar from '@/components/layout/Sidebar';
import {
    getSupplierImports,
    type SupplierImport,
    type ExportStatus, // 👈 dùng lại type từ service
} from '@/services/inventory.service';

// dùng luôn ExportStatus làm ImportStatus cho đỡ rối
type ImportStatus = ExportStatus;

interface ImportRecord {
    id: number;
    code: string;
    supplier: string;
    value: string;
    datetime: string;
    status: ImportStatus;
    type: 'supplier' | 'employee';
}

const statusConfig: Record<ImportStatus, { label: string; color: string }> = {
    PENDING: { label: 'Chờ nhập', color: 'bg-[#fcbd17]' },
    IMPORTED: { label: 'Đã nhập', color: 'bg-[#1ea849]' },
    CANCELLED: { label: 'Đã hủy', color: 'bg-[#a0a0a0]' },
    APPROVED: { label: 'Đã duyệt', color: 'bg-[#1ea849]' },
    REJECTED: { label: 'Từ chối', color: 'bg-[#ee4b3d]' },
    EXPORTED: { label: 'Đã xuất', color: 'bg-[#3573eb]' },
    RETURNED: { label: 'Hoàn hàng', color: 'bg-[#b84ebb]' },
};

function formatCurrency(value: number | null | undefined) {
    const n = Number(value ?? 0);
    return new Intl.NumberFormat('vi-VN').format(n);
}

function formatDateTime(value: string | null | undefined) {
    if (!value) return '';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleString('vi-VN');
}

export default function ImportReceiptsPage() {
    const router = useRouter();

    const [data, setData] = useState<SupplierImport[]>([]);
    const [suppliers, setSuppliers] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [loadingSuppliers, setLoadingSuppliers] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [sortField, setSortField] = useState<'value' | 'datetime' | null>(null);
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

    // filter state
    const [codeFilter, setCodeFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState<'ALL' | ImportStatus>('ALL');
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const [supplierFilter, setSupplierFilter] = useState<number | 'ALL'>('ALL');

    // pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(7);

    const fetchSuppliers = async () => {
        try {
            setLoadingSuppliers(true);
            const { getSuppliers } = await import('@/services/supplier.service');
            const list = await getSuppliers('NCC');
            setSuppliers(list);
        } catch (e) {
            console.error('Lỗi khi tải danh sách nhà cung cấp:', e);
        } finally {
            setLoadingSuppliers(false);
        }
    };

    const loadImports = async () => {
        try {
            setLoading(true);
            setError(null);

            const imports: SupplierImport[] = await getSupplierImports({
                status: statusFilter === 'ALL' ? 'ALL' : statusFilter,
                code: codeFilter || undefined,
                fromDate: fromDate || undefined,
                toDate: toDate || undefined,
            });

            // Apply supplier filter
            const filtered = supplierFilter === 'ALL'
                ? imports
                : imports.filter(im => im.supplierId === supplierFilter);

            setData(filtered);
            setCurrentPage(1);
        } catch (err) {
            // tránh dùng any
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError('Lỗi tải danh sách phiếu nhập');
            }
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSuppliers();
        loadImports();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleSort = (field: 'value' | 'datetime') => {
        const newDirection =
            sortField === field && sortDirection === 'asc' ? 'desc' : 'asc';
        setSortField(field);
        setSortDirection(newDirection);

        const sorted = [...data].sort((a, b) => {
            if (field === 'value') {
                const valueA = a.totalValue || 0;
                const valueB = b.totalValue || 0;
                return newDirection === 'asc' ? valueA - valueB : valueB - valueA;
            } else {
                const dateA = new Date(a.importsDate).getTime();
                const dateB = new Date(b.importsDate).getTime();
                return newDirection === 'asc' ? dateA - dateB : dateB - dateA;
            }
        });

        setData(sorted);
    };

    const handleSearchClick = () => {
        setCurrentPage(1);
        loadImports();
    };

    // Supplier map
    const supplierMap = new Map<number, string>();
    suppliers.forEach((s) => supplierMap.set(s.id, s.name));

    // Pagination calculations
    const totalItems = data.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentData = data.slice(startIndex, endIndex);
    const displayStart = totalItems === 0 ? 0 : startIndex + 1;
    const displayEnd = Math.min(endIndex, totalItems);

    const handlePreviousPage = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
        }
    };

    const handleNextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1);
        }
    };

    return (
        <div className="min-h-screen">
            <Header />
            <Sidebar />

            <main className="ml-[377px] mt-[113px] p-6 pr-12">
                {/* Page Title */}
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-800">Phiếu nhập kho</h1>
                    <p className="text-gray-500 text-sm mt-1">Quản lý các phiếu nhập kho từ nhà cung cấp</p>
                </div>

                {/* Filter Section */}
                <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
                    <div className="grid grid-cols-5 gap-4 mb-4">
                        {/* Mã phiếu */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Mã phiếu
                            </label>
                            <input
                                type="text"
                                value={codeFilter}
                                onChange={(e) => setCodeFilter(e.target.value)}
                                className="w-full px-4 py-2 bg-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Nhập mã phiếu"
                            />
                        </div>

                        {/* Nhà cung cấp */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Nhà cung cấp
                            </label>
                            <div className="relative">
                                <select
                                    className="w-full px-4 py-2 bg-gray-100 rounded-md appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    value={supplierFilter === 'ALL' ? 'ALL' : String(supplierFilter)}
                                    onChange={(e) => setSupplierFilter(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))}
                                    disabled={loadingSuppliers}
                                >
                                    <option value="ALL">Tất cả</option>
                                    {suppliers.map((s) => (
                                        <option key={s.id} value={s.id}>
                                            {s.name}
                                        </option>
                                    ))}
                                </select>
                                <svg
                                    className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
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

                        {/* Tình trạng */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Tình trạng
                            </label>
                            <div className="relative">
                                <select
                                    className="w-full px-4 py-2 bg-gray-100 rounded-md appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    value={statusFilter}
                                    onChange={(e) =>
                                        setStatusFilter(e.target.value as 'ALL' | ImportStatus)
                                    }
                                >
                                    <option value="ALL">Tất cả</option>
                                    <option value="PENDING">Chờ nhập</option>
                                    <option value="IMPORTED">Đã nhập</option>
                                    <option value="CANCELLED">Đã hủy</option>
                                </select>
                                <svg
                                    className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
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

                        {/* Từ ngày */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Từ ngày
                            </label>
                            <div className="relative">
                                <input
                                    type="date"
                                    value={fromDate}
                                    onChange={(e) => setFromDate(e.target.value)}
                                    className="w-full px-4 py-2 bg-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                        </div>

                        {/* Đến ngày */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Đến ngày
                            </label>
                            <div className="relative">
                                <input
                                    type="date"
                                    value={toDate}
                                    onChange={(e) => setToDate(e.target.value)}
                                    className="w-full px-4 py-2 bg-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3">
                        <button
                            onClick={handleSearchClick}
                            className="px-6 py-2 bg-[#97a2ff] hover:bg-[#8591ff] text-black rounded-md transition-colorsریف flex items-center gap-2 disabled:opacity-60"
                            disabled={loading}
                        >
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                <circle
                                    cx="7"
                                    cy="7"
                                    r="5"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                />
                                <path
                                    d="M11 11L14 14"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                />
                            </svg>
                            {loading ? 'Đang tải...' : 'Tìm kiếm'}
                        </button>
                        <button
                            onClick={() =>
                                router.push('/dashboard/products/import/create-import-receipt')
                            }
                            className="px-6 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg transition-colors flex items-center gap-2 shadow-lg"
                        >
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                <path
                                    d="M8 3V13M3 8H13"
                                    stroke="white"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                />
                            </svg>
                            Tạo phiếu nhập kho
                        </button>
                    </div>

                    {error && (
                        <p className="mt-3 text-sm text-red-600 text-right">{error}</p>
                    )}
                </div>

                {/* Table */}
                <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full table-fixed">
                            <colgroup>
                                <col className="w-[80px]" />
                                <col className="w-[150px]" />
                                <col className="w-[200px]" />
                                <col className="w-[140px]" />
                                <col className="w-[200px]" />
                                <col className="w-[150px]" />
                                <col className="w-[120px]" />
                            </colgroup>
                            <thead>
                                <tr className="bg-cyan-600 text-white h-[48px]">
                                    <th className="px-4 text-center font-bold text-sm">STT</th>
                                    <th className="px-4 text-center font-bold text-sm">
                                        Mã phiếu
                                    </th>
                                    <th className="px-4 text-center font-bold text-sm">
                                        Nguồn nhập
                                    </th>
                                    <th className="px-4 text-center font-bold text-sm">
                                        <button
                                            onClick={() => handleSort('value')}
                                            className="flex items-center justify-center gap-2 w-full hover:bg-white/10 py-2 rounded transition-colors"
                                        >
                                            Giá trị
                                            <svg
                                                width="16"
                                                height="16"
                                                viewBox="0 0 16 16"
                                                fill="white"
                                                className="transition-transform"
                                            >
                                                <path
                                                    d="M8 3L11 7H5L8 3Z"
                                                    opacity={
                                                        sortField === 'value' && sortDirection === 'asc'
                                                            ? 1
                                                            : 0.4
                                                    }
                                                />
                                                <path
                                                    d="M8 13L5 9H11L8 13Z"
                                                    opacity={
                                                        sortField === 'value' && sortDirection === 'desc'
                                                            ? 1
                                                            : 0.4
                                                    }
                                                />
                                            </svg>
                                        </button>
                                    </th>
                                    <th className="px-4 text-center font-bold text-sm">
                                        <button
                                            onClick={() => handleSort('datetime')}
                                            className="flex items-center justify-center gap-2 w-full hover:bg-white/10 py-2 rounded transition-colors"
                                        >
                                            Thời gian
                                            <svg
                                                width="16"
                                                height="16"
                                                viewBox="0 0 16 16"
                                                fill="white"
                                                className="transition-transform"
                                            >
                                                <path
                                                    d="M8 3L11 7H5L8 3Z"
                                                    opacity={
                                                        sortField === 'datetime' &&
                                                            sortDirection === 'asc'
                                                            ? 1
                                                            : 0.4
                                                    }
                                                />
                                                <path
                                                    d="M8 13L5 9H11L8 13Z"
                                                    opacity={
                                                        sortField === 'datetime' &&
                                                            sortDirection === 'desc'
                                                            ? 1
                                                            : 0.4
                                                    }
                                                />
                                            </svg>
                                        </button>
                                    </th>
                                    <th className="px-4 text-center font-bold text-sm">
                                        Tình trạng
                                    </th>
                                    <th className="px-4 text-center font-bold text-sm">
                                        Thao tác
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="text-center py-4 text-sm text-gray-500"
                                        >
                                            {loading
                                                ? 'Đang tải dữ liệu...'
                                                : 'Không có phiếu nhập nào'}
                                        </td>
                                    </tr>
                                ) : (
                                    currentData.map((record, index) => (
                                        <tr
                                            key={record.id}
                                            className="border-b border-gray-200 hover:bg-gray-50 transition-colors h-[48px]"
                                        >
                                            <td className="px-4 text-center text-sm">
                                                {startIndex + index + 1}
                                            </td>
                                            <td className="px-4 text-center text-sm">
                                                {record.code}
                                            </td>
                                            <td className="px-4 text-center text-sm">
                                                {record.supplierName || supplierMap.get(record.supplierId) || `NCC #${record.supplierId}`}
                                            </td>
                                            <td className="px-4 text-center text-sm">
                                                {formatCurrency(record.totalValue)}
                                            </td>
                                            <td className="px-4 text-center text-sm whitespace-nowrap">
                                                {formatDateTime(record.importsDate)}
                                            </td>
                                            <td className="px-4 text-center">
                                                <span
                                                    className={`inline-block px-4 py-1 rounded-md text-sm font-medium text-black ${statusConfig[record.status].color
                                                        }`}
                                                >
                                                    {statusConfig[record.status].label}
                                                </span>
                                            </td>
                                            <td className="px-4">
                                                <div className="flex items-center justify-center gap-3">
                                                    <button
                                                        onClick={() =>
                                                            router.push(
                                                                `/dashboard/products/import/view-import-receipt/${record.id}`,
                                                            )
                                                        }
                                                        className="hover:scale-110 transition-transform"
                                                        title="Xem chi tiết"
                                                    >
                                                        <span className="px-3 py-1 bg-cyan-100 text-cyan-700 rounded text-xs font-medium hover:bg-cyan-200 transition-colors">
                                                            Xem
                                                        </span>
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            if (record.status !== 'IMPORTED' && record.status !== 'CANCELLED') {
                                                                router.push(
                                                                    `/dashboard/products/import/edit-import-receipt/${record.id}`,
                                                                );
                                                            }
                                                        }}
                                                        disabled={record.status === 'IMPORTED' || record.status === 'CANCELLED'}
                                                        className={`transition-colors ${record.status === 'IMPORTED' || record.status === 'CANCELLED'
                                                            ? 'opacity-40 cursor-not-allowed'
                                                            : 'cursor-pointer'
                                                            }`}
                                                        title={
                                                            record.status === 'IMPORTED' || record.status === 'CANCELLED'
                                                                ? 'Không thể chỉnh sửa'
                                                                : 'Chỉnh sửa'
                                                        }
                                                    >
                                                        <span className={`px-3 py-1 rounded text-xs font-medium transition-colors ${record.status === 'IMPORTED' || record.status === 'CANCELLED'
                                                            ? 'bg-gray-100 text-gray-400'
                                                            : 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                                                            }`}>
                                                            Sửa
                                                        </span>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
                        <div className="text-sm text-gray-600">
                            Hiển thị {displayStart} - {displayEnd}/{totalItems} bản ghi
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={handlePreviousPage}
                                disabled={currentPage === 1}
                                className="px-4 py-2 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Trước
                            </button>
                            <span className="px-4 py-2 text-sm">
                                Trang {currentPage}/{totalPages || 1}
                            </span>
                            <button
                                onClick={handleNextPage}
                                disabled={currentPage >= totalPages}
                                className="px-4 py-2 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Sau
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
