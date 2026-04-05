'use client';

import {
  ChangeEvent,
  FormEvent,
  useEffect,
  useState,
} from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/layout/Header';
import Sidebar from '@/components/layout/Sidebar';
import { createProduct, uploadProductImage } from '@/services/product.service';
import type { ProductPayload } from '@/types/product';
import { Category } from '@/types/category';
import { getCategories } from '@/services/category.service';

// 👉 import NCC
import { getSuppliers, type Supplier } from '@/services/supplier.service';

// 👉 import Units
import { getUnits } from '@/services/unit.service';
import type { Unit } from '@/types/unit';
import { aiProductDescription } from '@/services/ai.service';

// Bỏ dấu . , khoảng trắng rồi convert sang số
function parseMoney(input: string): number {
  if (!input) return 0;
  const cleaned = input.replace(/[.,\s]/g, '');
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}

export default function CreateProductPage() {
  const router = useRouter();

  // form state
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState<number | ''>('');
  const [unitId, setUnitId] = useState<number | ''>('');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState(''); // số lượng tồn ban đầu
  const [importPrice, setImportPrice] = useState('');
  const [salePrice, setSalePrice] = useState('');
  const [stockMin, setStockMin] = useState('');
  const [stockMax, setStockMax] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'active' | 'inactive'>('active');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // danh mục từ BE
  const [categories, setCategories] = useState<Category[]>([]);

  // 👉 danh sách NCC + supplierId được chọn
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [supplierId, setSupplierId] = useState<number | ''>('');

  // 👉 danh sách Units từ BE
  const [units, setUnits] = useState<Unit[]>([]);

  // AI mô tả sản phẩm
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiDescriptions, setAiDescriptions] = useState<{
    short?: string;
    seo?: string;
    long?: string;
    attributes?: string[];
  } | null>(null);
  const [selectedDescriptionType, setSelectedDescriptionType] = useState<'short' | 'seo' | 'long'>('long');

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      try {
        const [catList, supplierList, unitList] = await Promise.all([
          getCategories(),
          getSuppliers(),
          getUnits(),
        ]);
        if (!cancelled) {
          setCategories(catList);
          setSuppliers(supplierList);
          setUnits(unitList);
          // Set default unit nếu có và chưa có unit nào được chọn
          if (unitList.length > 0 && unitId === '') {
            const activeUnit = unitList.find((u) => u.active !== false) || unitList[0];
            if (activeUnit) {
              setUnitId(activeUnit.id);
            }
          }
        }
      } catch (err) {
        console.error('Lỗi tải dữ liệu', err);
      }
    };

    fetchData();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Chỉ chạy một lần khi mount

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      let imagePath: string | null = null;

      if (imageFile) {
        // BE trả về relative path: /uploads/products/xxx.jpg
        imagePath = await uploadProductImage(imageFile);
      }

      // Cắt ngắn mô tả nếu quá dài (giới hạn 2000 ký tự để an toàn với database)
      const trimmedDescription = description && description.length > 2000 
        ? description.substring(0, 2000) + '...' 
        : description;

      const payload: ProductPayload = {
        code,
        name,
        shortDescription: trimmedDescription,
        image: imagePath, // Lưu relative path vào DB
        unitPrice: parseMoney(price),
        quantity: quantity === '' ? 0 : Number(quantity),
        minStock: stockMin === '' ? null : Number(stockMin),
        maxStock: stockMax === '' ? null : Number(stockMax),
        status,
        categoryId: categoryId === '' ? null : Number(categoryId),
        // 👉 map supplierId đã chọn, nếu không chọn thì null
        supplierId: supplierId === '' ? null : Number(supplierId),
        // 👉 map unitId
        unitId: unitId === '' ? null : Number(unitId),
      };

      await createProduct(payload);
      router.push('/dashboard/products');
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Có lỗi xảy ra khi lưu hàng hóa';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setImageFile(file);

    if (file) {
      const url = URL.createObjectURL(file);
      setImagePreview(url);
    } else {
      setImagePreview(null);
    }
  };

  return (
    <div className="min-h-screen">
      <Header />
      <Sidebar />

      <main className="ml-[377px] mt-[113px] p-6 pr-12">
        {/* Breadcrumb */}
        <div className="mb-4">
          <p className="text-base font-bold text-gray-800">
            Danh mục &gt; Danh mục hàng hóa &gt; Thêm hàng hóa
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-cyan-600 px-6 py-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-xl">📦</span>
              Thêm hàng hóa mới
            </h2>
          </div>

          <div className="p-6">
            {error && (
              <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
            {/* Mã hàng hóa */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="code"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Mã hàng hóa <span className="text-red-500">*</span>
                </label>
                <input
                  id="code"
                  type="text"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
                  placeholder="Nhập mã hàng hóa"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  required
                />
              </div>

              {/* Tên hàng hóa */}
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Tên hàng hóa <span className="text-red-500">*</span>
                </label>
                <input
                  id="name"
                  type="text"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
                  placeholder="Nhập tên hàng hóa"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Nhóm hàng + Nguồn hàng */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="category"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Nhóm hàng <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    id="category"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 appearance-none bg-white transition-colors"
                    value={categoryId}
                    onChange={(e) =>
                      setCategoryId(
                        e.target.value === '' ? '' : Number(e.target.value),
                      )
                    }
                    required
                  >
                    <option value="">Chọn nhóm hàng</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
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

              <div>
                <label
                  htmlFor="supplier"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Nguồn hàng / Nhà cung cấp
                </label>
                <div className="relative">
                  <select
                    id="supplier"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 appearance-none bg-white transition-colors"
                    value={supplierId}
                    onChange={(e) =>
                      setSupplierId(
                        e.target.value === '' ? '' : Number(e.target.value),
                      )
                    }
                  >
                    <option value="">Chọn nhà cung cấp</option>
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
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
            </div>

            {/* Đơn vị tính + Đơn giá */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="unit"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Đơn vị tính <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    id="unit"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 appearance-none bg-white transition-colors"
                    value={unitId}
                    onChange={(e) =>
                      setUnitId(
                        e.target.value === '' ? '' : Number(e.target.value),
                      )
                    }
                    required
                  >
                    <option value="">Chọn đơn vị tính</option>
                    {units
                      .filter((u) => u.active !== false)
                      .map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name}
                        </option>
                      ))}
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

              <div>
                <label
                  htmlFor="price"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Đơn giá <span className="text-red-500">*</span>
                </label>
                <input
                  id="price"
                  type="text"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
                  placeholder="Nhập đơn giá"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Số lượng tồn + Giá nhập */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="quantity"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Số lượng tồn
                </label>
                <input
                  id="quantity"
                  type="number"
                  min={0}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
                  placeholder="Nhập số lượng tồn ban đầu"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                />
              </div>

              <div>
                <label
                  htmlFor="importPrice"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Giá nhập
                </label>
                <input
                  id="importPrice"
                  type="text"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
                  placeholder="Nhập giá nhập"
                  value={importPrice}
                  onChange={(e) => setImportPrice(e.target.value)}
                />
              </div>
            </div>

            {/* Giá bán + Tồn kho tối thiểu */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="salePrice"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Giá bán
                </label>
                <input
                  id="salePrice"
                  type="text"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
                  placeholder="Nhập giá bán"
                  value={salePrice}
                  onChange={(e) => setSalePrice(e.target.value)}
                />
              </div>

              <div>
                <label
                  htmlFor="stockMin"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Tồn kho tối thiểu
                </label>
                <input
                  id="stockMin"
                  type="number"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
                  placeholder="Nhập số lượng tồn kho tối thiểu"
                  value={stockMin}
                  onChange={(e) => setStockMin(e.target.value)}
                />
              </div>
            </div>

            {/* Tồn kho tối đa */}
            <div>
              <label
                htmlFor="stockMax"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Tồn kho tối đa
              </label>
              <input
                id="stockMax"
                type="number"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
                placeholder="Nhập số lượng tồn kho tối đa"
                value={stockMax}
                onChange={(e) => setStockMax(e.target.value)}
              />
            </div>

            {/* Mô tả + AI gợi ý */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label
                  htmlFor="description"
                  className="text-sm font-medium text-gray-700"
                >
                  Mô tả
                </label>
                <button
                  type="button"
                  onClick={async () => {
                    if (!name.trim()) {
                      setAiError('Vui lòng nhập tên hàng hóa trước khi gọi AI.');
                      return;
                    }
                    setAiError(null);
                    setAiLoading(true);
                    try {
                      const data = await aiProductDescription(name);
                      setAiDescriptions({
                        short: data.shortDescription,
                        seo: data.seoDescription,
                        long: data.longDescription,
                        attributes: data.attributes,
                      });
                      setDescription(data.longDescription || data.seoDescription || data.shortDescription || '');
                      setSelectedDescriptionType('long');
                    } catch (err) {
                      console.error('AI mô tả sản phẩm lỗi:', err);
                      setAiError(
                        err instanceof Error ? err.message : 'Có lỗi khi gọi AI.',
                      );
                    } finally {
                      setAiLoading(false);
                    }
                  }}
                  disabled={aiLoading}
                  className="px-3 py-1 rounded-md text-xs font-medium bg-cyan-600 text-white hover:bg-cyan-700 disabled:opacity-60 transition-colors"
                >
                  {aiLoading ? 'Đang sinh mô tả...' : '🤖 Gợi ý bằng AI'}
                </button>
              </div>

              {/* Hiển thị 3 phiên bản nếu có */}
              {aiDescriptions && (
                <div className="border border-cyan-200 rounded-lg p-3 bg-cyan-50 mb-3 space-y-2">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDescriptionType('short');
                        setDescription(aiDescriptions.short || '');
                      }}
                      className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                        selectedDescriptionType === 'short'
                          ? 'bg-cyan-600 text-white'
                          : 'bg-white text-gray-700 hover:bg-cyan-100'
                      }`}
                    >
                      Ngắn
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDescriptionType('seo');
                        setDescription(aiDescriptions.seo || '');
                      }}
                      className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                        selectedDescriptionType === 'seo'
                          ? 'bg-cyan-600 text-white'
                          : 'bg-white text-gray-700 hover:bg-cyan-100'
                      }`}
                    >
                      SEO
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDescriptionType('long');
                        setDescription(aiDescriptions.long || '');
                      }}
                      className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                        selectedDescriptionType === 'long'
                          ? 'bg-cyan-600 text-white'
                          : 'bg-white text-gray-700 hover:bg-cyan-100'
                      }`}
                    >
                      Chi tiết
                    </button>
                  </div>
                </div>
              )}

              {/* Gợi ý attributes */}
              {aiDescriptions?.attributes && aiDescriptions.attributes.length > 0 && (
                <div className="border border-amber-200 rounded-lg p-3 bg-amber-50 mb-3">
                  <p className="text-xs font-medium text-amber-800 mb-2">
                    Gợi ý thuộc tính:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {aiDescriptions.attributes.map((attr, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 bg-white border border-amber-300 rounded text-xs text-amber-900"
                      >
                        {attr}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <textarea
                id="description"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors h-24 resize-none"
                placeholder="Nhập hoặc chỉnh sửa mô tả sản phẩm"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              {aiError && (
                <p className="text-xs text-red-600 mt-1">{aiError}</p>
              )}
            </div>

            {/* Hình ảnh + Trạng thái */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="image"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Hình ảnh
                </label>
                <input
                  id="image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors text-sm"
                />
                {imagePreview && (
                  <img
                    src={imagePreview}
                    alt="Xem trước hình ảnh"
                    className="h-20 object-cover rounded border mt-2"
                  />
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Trạng thái
                </label>
                <div className="flex items-center gap-6 pt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      value="active"
                      checked={status === 'active'}
                      onChange={() => setStatus('active')}
                      className="w-4 h-4 text-cyan-600 focus:ring-cyan-500"
                    />
                    <span className="text-sm text-gray-700">Đang kinh doanh</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      value="inactive"
                      checked={status === 'inactive'}
                      onChange={() => setStatus('inactive')}
                      className="w-4 h-4 text-cyan-600 focus:ring-cyan-500"
                    />
                    <span className="text-sm text-gray-700">Ngừng kinh doanh</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Nút action */}
            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
              <button
                type="button"
                onClick={() => router.back()}
                className="px-6 py-2.5 bg-gray-500 hover:bg-gray-600 text-white rounded-lg font-medium text-sm transition-colors"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg font-medium text-sm transition-colors disabled:opacity-60"
              >
                {loading ? 'Đang lưu...' : 'Lưu'}
              </button>
            </div>
          </form>
          </div>
        </div>
      </main>
    </div>
  );
}
