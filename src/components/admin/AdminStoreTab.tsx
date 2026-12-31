import { useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  adminDeleteStoreProduct,
  adminSaveStoreProduct,
  adminUpdateStoreOrderStatus,
  formatTimestamp,
} from '../../services/firestoreService';
import type {
  StoreCategory,
  StoreOrder,
  StoreOrderStatus,
  StoreProduct,
} from '../../types/models';
import { slugifyText } from '../../utils/validation';

const STORE_CATEGORIES: StoreCategory[] = [
  'Audit Kits',
  'Starter Packs',
  'Templates',
  'Guides',
];

const EMPTY_PRODUCT: Omit<StoreProduct, 'updatedAt'> = {
  id: '',
  slug: '',
  name: '',
  category: 'Audit Kits',
  shortDescription: '',
  description: '',
  priceUsd: 49,
  compareAtPriceUsd: undefined,
  deliveryFormat: 'Notion + Google Sheets + PDF',
  highlights: [],
  imageUrl: '',
  featured: false,
  active: true,
  orderIndex: 1,
};

export function StoreOrdersTab({
  orders,
  products,
  onReload,
  notify,
}: {
  orders: StoreOrder[];
  products: StoreProduct[];
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [editing, setEditing] = useState<Omit<StoreProduct, 'updatedAt'> | null>(null);
  const [highlightsText, setHighlightsText] = useState('');
  const [saving, setSaving] = useState(false);

  const revenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((acc, o) => acc + (Number(o.totalUsd) || 0), 0);

  const openNew = () => {
    setEditing({ ...EMPTY_PRODUCT, orderIndex: products.length + 1 });
    setHighlightsText('');
  };

  const openEdit = (prod: StoreProduct) => {
    setEditing({
      id: prod.id,
      slug: prod.slug,
      name: prod.name,
      category: prod.category,
      shortDescription: prod.shortDescription,
      description: prod.description,
      priceUsd: prod.priceUsd,
      compareAtPriceUsd: prod.compareAtPriceUsd,
      deliveryFormat: prod.deliveryFormat,
      highlights: prod.highlights,
      imageUrl: prod.imageUrl || '',
      featured: prod.featured,
      active: prod.active,
      orderIndex: prod.orderIndex,
    });
    setHighlightsText((prod.highlights || []).join('\n'));
  };

  async function handleSaveProduct(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    if (!editing.name.trim() || !editing.shortDescription.trim()) {
      notify('Product name and short description are required.', true);
      return;
    }
    const slug = slugifyText(editing.slug || editing.name);
    if (!slug) {
      notify('Please enter a valid product name or slug.', true);
      return;
    }
    setSaving(true);
    try {
      await adminSaveStoreProduct({
        ...editing,
        id: editing.id || `prod-${slug}`,
        slug,
        description: editing.description.trim() || editing.shortDescription.trim(),
        highlights: highlightsText
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean)
          .slice(0, 10),
      });
      setEditing(null);
      await onReload();
      notify('Store product saved.');
    } catch {
      notify('Could not save store product.', true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Total Order Requests</div>
          <div className="font-mono text-2xl font-bold text-[#101B3D] tabular-nums mt-1">
            {orders.length}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Pending Fulfillment</div>
          <div className="font-mono text-2xl font-bold text-[#7047EB] tabular-nums mt-1">
            {orders.filter((o) => o.status === 'pending').length}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Order Volume</div>
          <div className="font-mono text-2xl font-bold text-[#101B3D] tabular-nums mt-1">
            ${revenue.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Orders table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <div className="px-5 py-4 border-b border-slate-200">
          <h2 className="font-display text-base font-bold text-[#101B3D]">Store Orders</h2>
        </div>
        {orders.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No store order requests received yet. Orders submitted at /store appear here live.
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Items</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((ord) => (
                <tr key={ord.id}>
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-[#101B3D]">
                    {ord.orderNumber}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-[#101B3D]">{ord.customerName}</div>
                    <div className="text-xs text-slate-500">{ord.customerEmail}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600 max-w-xs">
                    {ord.items.map((it) => `${it.name} ×${it.quantity}`).join(', ')}
                  </td>
                  <td className="px-4 py-3 font-mono font-semibold text-[#101B3D] tabular-nums">
                    ${ord.totalUsd.toFixed(2)}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      aria-label={`Order status for ${ord.orderNumber}`}
                      value={ord.status}
                      onChange={async (e) => {
                        try {
                          await adminUpdateStoreOrderStatus(
                            ord.id,
                            e.target.value as StoreOrderStatus,
                          );
                          await onReload();
                          notify('Order status updated.');
                        } catch {
                          notify('Failed to update order status.', true);
                        }
                      }}
                      className="text-xs border border-slate-300 rounded-md px-2 py-1"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="fulfilled">Fulfilled</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500 tabular-nums">
                    {formatTimestamp(ord.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Add / Edit Product Form */}
      {editing && (
        <form
          onSubmit={handleSaveProduct}
          className="bg-white border border-[#7047EB]/40 rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#101B3D]">
              {editing.id ? 'Edit Store Product' : 'Add Store Product'}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              aria-label="Cancel product edit"
              className="p-1.5 text-slate-400 hover:text-[#101B3D] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#101B3D] mb-1">Product Name *</label>
              <input
                type="text"
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#101B3D] mb-1">Category</label>
              <select
                value={editing.category}
                onChange={(e) =>
                  setEditing({ ...editing, category: e.target.value as StoreCategory })
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              >
                {STORE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#101B3D] mb-1">Price (USD) *</label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={editing.priceUsd}
                onChange={(e) =>
                  setEditing({ ...editing, priceUsd: Number(e.target.value) || 0 })
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#101B3D] mb-1">
                Compare-at Price (USD)
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={editing.compareAtPriceUsd ?? ''}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    compareAtPriceUsd: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#101B3D] mb-1">
                Delivery Format *
              </label>
              <input
                type="text"
                value={editing.deliveryFormat}
                onChange={(e) => setEditing({ ...editing, deliveryFormat: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#101B3D] mb-1">Image URL</label>
              <input
                type="text"
                value={editing.imageUrl || ''}
                onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
                placeholder="/src/assets/images/..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#101B3D] mb-1">
              Short Description *
            </label>
            <input
              type="text"
              value={editing.shortDescription}
              onChange={(e) => setEditing({ ...editing, shortDescription: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#101B3D] mb-1">
              Full Description
            </label>
            <textarea
              rows={3}
              value={editing.description}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#101B3D] mb-1">
              Highlights (one per line)
            </label>
            <textarea
              rows={3}
              value={highlightsText}
              onChange={(e) => setHighlightsText(e.target.value)}
              placeholder="120-point audit scorecard&#10;JSON-LD schema templates"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#101B3D]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={editing.active}
                onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
              />
              Active on Storefront
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={editing.featured}
                onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
              />
              Featured Product
            </label>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#7047EB] rounded-lg hover:bg-[#5E38D6] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Product'}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Products catalog management */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-[#101B3D]">Store Products</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Add, edit, toggle visibility, or sync starter kits below.
            </p>
          </div>
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#7047EB] rounded-lg hover:bg-[#5E38D6] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add Product
          </button>
        </div>
        <div className="divide-y divide-slate-100">
          {products.map((prod) => (
            <div
              key={prod.id}
              className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#101B3D]">
                  {prod.name} ·{' '}
                  <span className="font-mono text-[#7047EB]">${prod.priceUsd}</span>
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {prod.category} · {prod.deliveryFormat}
                </div>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await adminSaveStoreProduct({ ...prod, active: !prod.active });
                      await onReload();
                      notify(`Product marked ${prod.active ? 'hidden' : 'active'}.`);
                    } catch {
                      notify('Failed to update product visibility.', true);
                    }
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
                    prod.active
                      ? 'bg-[#12C8D5]/10 border-[#12C8D5]/40 text-[#101B3D]'
                      : 'bg-slate-100 border-slate-200 text-slate-500'
                  }`}
                >
                  {prod.active ? 'Active' : 'Hidden'}
                </button>
                <button
                  type="button"
                  aria-label={`Edit ${prod.name}`}
                  onClick={() => openEdit(prod)}
                  className="p-1.5 text-slate-400 hover:text-[#101B3D] cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${prod.name}`}
                  onClick={async () => {
                    try {
                      await adminDeleteStoreProduct(prod.id);
                      await onReload();
                      notify('Product deleted.');
                    } catch {
                      notify('Failed to delete product.', true);
                    }
                  }}
                  className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
