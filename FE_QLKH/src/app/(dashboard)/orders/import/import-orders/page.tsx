'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/layout/Header';
import Sidebar from '@/components/layout/Sidebar';
import Pagination from '@/components/common/Pagination';
import { usePagination } from '@/hooks/usePagination';
import { getImportOrders, type ImportOrder, type ExportStatus } from '@/services/inventory.service';

const statusConfig = {
    PENDING: { label: 'Chờ duyệt', color: 'bg-[#fcbd17]' },
    APPROVED: { label: 'Đã duyệt', color: 'bg-[#1ea849]' },
    REJECTED: { label: 'Từ chối', color: 'bg-[#ee4b3d]' },
    IMPORTED: { label: 'Đã nhập', color: 'bg-[#3573eb]' },
    EXPORTED: { label: 'Đã xuất', color: 'bg-[#3573eb]' },
    CANCELLED: { label: 'Đã hủy', color: 'bg-gray-500' },
    RETURNED: { label: 'Hoàn hàng', color: 'bg-[#b84ebb]' },
};

export default function ImportOrdersPage() {
    const router = useRouter();
    const [data, setData] = useState<ImportOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const [sortField, setSortField] = useState<'totalValue' | null>(null);
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

    const { currentData, currentPage, totalPages, paginationInfo, goToPage } = usePagination(data, 10);

    // Filter states
    const [filterCode, setFilterCode] = useState('');
    const [filterStatus, setFilterStatus] = useState<ExportStatus | 'ALL'>('ALL');
    const [filterFromDate, setFilterFromDate] = useState('');
    const [filterToDate, setFilterToDate] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const result = await getImportOrders();

            // Fetch thông tin supplier cho các lệnh nhập nếu thiếu
            const { getSuppliers } = await import('@/services/supplier.service');
            const suppliers = await getSuppliers();

            // Map lại dữ liệu với thông tin supplier
            const mappedData = result.map(order => {
                if (!order.supplierName && order.supplierId) {
                    const supplier = suppliers.find(s => s.id === order.supplierId);
                    return {
                        ...order,
                        supplierName: supplier?.name || null,
                        supplierCode: supplier?.code || null,
                    };
                }
                return order;
            });

            setData(mappedData);
        } catch (error) {
            console.error('Lỗi khi tải danh sách lệnh nhập:', error);
            setData([]);
            // Không hiển thị alert để tránh làm phiền user khi API chưa sẵn sàng
            // alert('Không thể tải danh sách lệnh nhập kho');
        } finally {
            setLoading(false);
        }
    };

    const handleSort = (field: 'totalValue') => {
        const newDirection = sortField === field && sortDirection === 'asc' ? 'desc' : 'asc';
        setSortField(field);
        setSortDirection(newDirection);

        const sorted = [...data].sort((a, b) => {
            return newDirection === 'asc' ? a.totalValue - b.totalValue : b.totalValue - a.totalValue;
        });

        setData(sorted);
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

    const handleSearch = async () => {
        try {
            setLoading(true);
            const result = await getImportOrders({
                status: filterStatus,
                code: filterCode || undefined,
                fromDate: filterFromDate || undefined,
                toDate: filterToDate || undefined,
            });

            // Fetch thông tin supplier cho các lệnh nhập nếu thiếu
            const { getSuppliers } = await import('@/services/supplier.service');
            const suppliers = await getSuppliers();

            // Map lại dữ liệu với thông tin supplier
            const mappedData = result.map(order => {
                if (!order.supplierName && order.supplierId) {
                    const supplier = suppliers.find(s => s.id === order.supplierId);
                    return {
                        ...order,
                        supplierName: supplier?.name || null,
                        supplierCode: supplier?.code || null,
                    };
                }
                return order;
            });

            setData(mappedData);
            goToPage(1);
        } catch (error) {
            console.error('Lỗi khi tìm kiếm:', error);
            setData([]);
            alert('Không thể tìm kiếm lệnh nhập');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen">
            <Header />
            <Sidebar />

            <main className="ml-[377px] mt-[113px] p-6 pr-12">
                {/* Page Title */}
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-800">Lệnh nhập kho</h1>
                    <p className="text-gray-500 text-sm mt-1">Quản lý các lệnh nhập kho nội bộ</p>
                </div>

                {/* Filter Section */}
                <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
                    <div className="grid grid-cols-5 gap-4 mb-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Mã lệnh</label>
                            <input
                                type="text"
                                value={filterCode}
                                onChange={(e) => setFilterCode(e.target.value)}
                                className="w-full px-4 py-2 bg-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Nhập mã lệnh"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Nguồn xuất</label>
                            <div className="relative">
                                <select className="w-full px-4 py-2 bg-gray-100 rounded-md appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500">
                                    <option>Tất cả</option>
                                    <option>Đại lý A</option>
                                    <option>Đại lý B</option>
                                </select>
                                <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Tình trạng</label>
                            <div className="relative">
                                <select
                                    value={filterStatus}
                                    onChange={(e) => setFilterStatus(e.target.value as ExportStatus | 'ALL')}
                                    className="w-full px-4 py-2 bg-gray-100 rounded-md appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="ALL">Tất cả</option>
                                    <option value="PENDING">Chờ duyệt</option>
                                    <option value="APPROVED">Đã duyệt</option>
                                    <option value="REJECTED">Từ chối</option>
                                    <option value="IMPORTED">Đã nhập</option>
                                    <option value="CANCELLED">Đã hủy</option>
                                </select>
                                <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Từ ngày</label>
                            <input
                                type="date"
                                value={filterFromDate}
                                onChange={(e) => setFilterFromDate(e.target.value)}
                                className="w-full px-4 py-2 bg-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Đến ngày</label>
                            <input
                                type="date"
                                value={filterToDate}
                                onChange={(e) => setFilterToDate(e.target.value)}
                                className="w-full px-4 py-2 bg-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-3">
                        <button
                            onClick={handleSearch}
                            disabled={loading}
                            className="px-6 py-2 bg-[#97a2ff] hover:bg-[#8591ff] text-black rounded-md transition-colors flex items-center gap-2 disabled:opacity-50"
                        >
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="2" />
                                <path d="M11 11L14 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                            </svg>
                            Tìm kiếm
                        </button>
                        <button
                            onClick={() => router.push('/orders/import/create-import-order')}
                            className="px-6 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg transition-colors flex items-center gap-2 shadow-lg"
                        >
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                <path d="M8 3V13M3 8H13" stroke="white" strokeWidth="2" strokeLinecap="round" />
                            </svg>
                            Tạo lệnh nhập kho
                        </button>
                    </div>
                </div>

                {/* Table */}
                <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full table-fixed">
                            <colgroup>
                                <col className="w-[80px]" />
                                <col className="w-[180px]" />
                                <col className="w-[250px]" />
                                <col className="w-[180px]" />
                                <col className="w-[180px]" />
                                <col className="w-[150px]" />
                            </colgroup>
                            <thead>
                                <tr className="bg-cyan-600 text-white h-[48px]">
                                    <th className="px-4 text-center font-bold text-sm">STT</th>
                                    <th className="px-4 text-center font-bold text-sm">Mã lệnh</th>
                                    <th className="px-4 text-center font-bold text-sm">Nguồn xuất</th>
                                    <th className="px-4 text-center font-bold text-sm">
                                        <button
                                            onClick={() => handleSort('totalValue')}
                                            className="flex items-center justify-center gap-2 w-full hover:bg-white/10 py-2 rounded transition-colors"
                                        >
                                            Giá trị
                                            <svg width="16" height="16" viewBox="0 0 16 16" fill="white">
                                                <path d="M8 3L11 7H5L8 3Z" opacity={sortField === 'totalValue' && sortDirection === 'asc' ? 1 : 0.4} />
                                                <path d="M8 13L5 9H11L8 13Z" opacity={sortField === 'totalValue' && sortDirection === 'desc' ? 1 : 0.4} />
                                            </svg>
                                        </button>
                                    </th>
                                    <th className="px-4 text-center font-bold text-sm">Tình trạng</th>
                                    <th className="px-4 text-center font-bold text-sm">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                                            Đang tải dữ liệu...
                                        </td>
                                    </tr>
                                ) : data.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                                            Không có dữ liệu
                                        </td>
                                    </tr>
                                ) : (
                                    currentData.map((record, index) => (
                                        <tr key={`${record.id}-${index}`} className="border-b border-gray-200 hover:bg-gray-50 transition-colors h-[48px]">
                                            <td className="px-4 text-center text-sm">{(currentPage - 1) * paginationInfo.itemsPerPage + index + 1}</td>
                                            <td className="px-4 text-center text-sm">{record.code}</td>
                                            <td className="px-4 text-center text-sm">{record.supplierName || 'N/A'}</td>
                                            <td className="px-4 text-center text-sm">{formatCurrency(record.totalValue)}</td>
                                            <td className="px-4 text-center">
                                                <span className={`inline-block px-4 py-1 rounded-md text-sm font-medium text-black ${statusConfig[record.status]?.color || 'bg-gray-300'}`}>
                                                    {statusConfig[record.status]?.label || record.status}
                                                </span>
                                            </td>
                                            <td className="px-4">
                                                <div className="flex items-center justify-center gap-3">
                                                    <button
                                                        onClick={() => router.push(`/orders/import/view-import-order/${record.id}`)}
                                                        className="transition-colors"
                                                        title="Xem chi tiết"
                                                    >
                                                        <span className="px-3 py-1 bg-cyan-100 text-cyan-700 rounded text-xs font-medium hover:bg-cyan-200 transition-colors">
                                                            Xem
                                                        </span>
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            if (
                                                                record.status !== 'APPROVED' &&
                                                                record.status !== 'CANCELLED'
                                                            ) {
                                                                router.push(`/orders/import/edit-import-order/${record.id}`);
                                                            }
                                                        }}
                                                        disabled={
                                                            record.status === 'APPROVED' ||
                                                            record.status === 'CANCELLED'
                                                        }
                                                        className={`transition-colors ${record.status === 'APPROVED' ||
                                                            record.status === 'CANCELLED'
                                                            ? 'opacity-40 cursor-not-allowed'
                                                            : 'cursor-pointer'
                                                            }`}
                                                        title={
                                                            record.status === 'APPROVED' ||
                                                                record.status === 'CANCELLED'
                                                                ? 'Không thể chỉnh sửa'
                                                                : 'Chỉnh sửa'
                                                        }
                                                    >
                                                        <span className={`px-3 py-1 rounded text-xs font-medium transition-colors ${record.status === 'APPROVED' || record.status === 'CANCELLED'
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

                    {!loading && data.length > 0 && (
                        <div className="p-4 border-t border-gray-200">
                            <Pagination
                                currentPage={currentPage}
                                totalPages={totalPages}
                                totalItems={paginationInfo.totalItems}
                                itemsPerPage={paginationInfo.itemsPerPage}
                                onPageChange={goToPage}
                            />
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
