import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Check,
  CheckCircle2,
  Loader2,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SmartImage } from '../components/SmartImage';
import { auth } from '../lib/firebase';
import { submitStoreOrder } from '../services/firestoreService';
import type { CartItem, StoreCategory, StoreProduct } from '../types/models';
import { computeCartSubtotal, validateStoreOrderInput } from '../utils/validation';

const CATEGORIES: ('All' | StoreCategory)[] = [
  'All',
  'Audit Kits',
  'Starter Packs',
  'Templates',
  'Guides',
];

interface StorePageProps {
  products: StoreProduct[];
  cart: CartItem[];
  onAddToCart: (product: StoreProduct) => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onNavigate: (path: string) => void;
  onOpenPopup: () => void;
}

export function StorePage({
  products,
  cart,
  onAddToCart,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onNavigate,
  onOpenPopup,
}: StorePageProps) {
  const [user, setUser] = useState<User | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<'All' | StoreCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeProduct, setActiveProduct] = useState<StoreProduct | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [addedId, setAddedId] = useState<string | null>(null);

  // Checkout state
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [company, setCompany] = useState('');
  const [notes, setNotes] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u) {
        setCustomerName((prev) => prev || u.displayName || '');
        setCustomerEmail((prev) => prev || u.email || '');
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveProduct(null);
        setCartOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const catMatch = selectedCategory === 'All' || p.category === selectedCategory;
      const textMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [products, selectedCategory, searchQuery]);

  const itemCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart],
  );
  const subtotal = useMemo(
    () =>
      computeCartSubtotal(
        cart.map((c) => ({ priceUsd: c.product.priceUsd, quantity: c.quantity })),
      ),
    [cart],
  );

  const handleQuickAdd = (product: StoreProduct) => {
    onAddToCart(product);
    setAddedId(product.id);
    window.setTimeout(() => setAddedId(null), 1500);
  };

  async function handleCheckout(e: FormEvent) {
    e.preventDefault();
    setSubmitError('');
    if (cart.length === 0) return;

    const validation = validateStoreOrderInput({
      customerName,
      customerEmail,
      customerPhone,
      company,
      notes,
      honeypot,
    });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const result = await submitStoreOrder({
        customerName,
        customerEmail,
        customerPhone,
        company,
        notes,
        items: cart.map((c) => ({
          productId: c.product.id,
          name: c.product.name,
          priceUsd: c.product.priceUsd,
          quantity: c.quantity,
        })),
        totalUsd: subtotal,
        userId: user?.uid,
      });
      setConfirmedOrder(result.orderNumber);
      onClearCart();
      setNotes('');
    } catch {
      setSubmitError('We could not place your order request right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-[#F7F8FC]">
      {/* Store Hero */}
      <section className="bg-[#101B3D] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-10 lg:py-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-2xl">
              <div className="text-xs font-semibold tracking-wide text-[#12C8D5] mb-3">
                Ayush Media Works Store
              </div>
              <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight leading-tight">
                Growth kits, templates &amp; audit playbooks.
              </h1>
              <p className="text-base text-slate-300 leading-relaxed mt-4">
                The exact SEO checklists, Google Ads structures, and landing page wireframes our agency team uses to drive measurable client outcomes—ready to deploy inside your business today.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onOpenPopup}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-white/10 border border-white/20 rounded-lg hover:bg-white/15 transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#12C8D5]" aria-hidden="true" />
                Claim Free Audit
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmedOrder(null);
                  setCartOpen(true);
                }}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#101B3D] bg-[#12C8D5] rounded-lg hover:bg-[#0FB5C2] transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                View Cart ({itemCount})
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-10 lg:py-12">
        <Breadcrumbs items={[{ label: 'Digital Store' }]} onNavigate={onNavigate} />

        {/* Filter Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Product categories">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#101B3D] text-white border-[#101B3D]'
                      : 'bg-white text-slate-600 border-slate-200 hover:text-[#101B3D] hover:border-slate-300'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search store products"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search kits or templates..."
              className="w-full pl-9 pr-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-[#101B3D] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#7047EB]"
            />
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
            <p className="text-base font-semibold text-[#101B3D]">No products match your filter</p>
            <p className="text-sm text-slate-500 mt-1 mb-4">
              Try clearing your search term or switching back to All categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#7047EB] rounded-lg hover:bg-[#5E38D6] cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => {
              const isJustAdded = addedId === product.id;
              return (
                <article
                  key={product.id}
                  className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col hover:border-[#7047EB]/50 transition-colors"
                >
                  <div className="aspect-[16/10] bg-slate-100 overflow-hidden">
                    <SmartImage
                      src={product.imageUrl || ''}
                      alt={`${product.name} preview`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex items-center justify-between gap-2 text-xs mb-2">
                      <span className="font-semibold text-[#7047EB]">{product.category}</span>
                      <span className="text-slate-400 truncate">{product.deliveryFormat.split('+')[0].trim()}</span>
                    </div>
                    <h2 className="font-display text-lg font-bold text-[#101B3D] leading-snug">
                      {product.name}
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed mt-2 flex-1">
                      {product.shortDescription}
                    </p>

                    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                      <div className="flex items-baseline gap-2">
                        <span className="font-mono text-xl font-bold text-[#101B3D] tabular-nums">
                          ${product.priceUsd}
                        </span>
                        {product.compareAtPriceUsd && product.compareAtPriceUsd > product.priceUsd && (
                          <span className="font-mono text-xs text-slate-400 line-through tabular-nums">
                            ${product.compareAtPriceUsd}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveProduct(product)}
                          className="px-3 py-2 text-xs font-semibold text-[#101B3D] border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                        >
                          Details
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickAdd(product)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white rounded-lg transition-colors cursor-pointer ${
                            isJustAdded
                              ? 'bg-[#12C8D5] text-[#101B3D]'
                              : 'bg-[#7047EB] hover:bg-[#5E38D6]'
                          }`}
                        >
                          {isJustAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              Added
                            </>
                          ) : (
                            'Add to Cart'
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Store note */}
        <div className="mt-12 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h3 className="font-display text-lg font-bold text-[#101B3D]">
              Need done-for-you implementation instead?
            </h3>
            <p className="text-sm text-slate-600 mt-1">
              Our specialists handle SEO, Google Ads, web builds, and creative execution end-to-end. Order any kit or book a complimentary scope call.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/contact')}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#101B3D] rounded-lg hover:bg-[#172554] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Talk to Our Team
          </button>
        </div>
      </section>

      {/* Product Detail Modal */}
      {activeProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#101B3D]/70 backdrop-blur-xs"
          onClick={() => setActiveProduct(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-slate-200 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-[16/8] bg-slate-100 relative overflow-hidden">
              <SmartImage
                src={activeProduct.imageUrl || ''}
                alt={`${activeProduct.name} detailed preview`}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                aria-label="Close product details"
                onClick={() => setActiveProduct(null)}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 text-[#101B3D] flex items-center justify-center shadow hover:bg-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 sm:p-8">
              <div className="text-xs font-semibold text-[#7047EB] mb-1">
                {activeProduct.category} · {activeProduct.deliveryFormat}
              </div>
              <h2
                id="product-modal-title"
                className="font-display text-2xl font-bold text-[#101B3D]"
              >
                {activeProduct.name}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mt-3">
                {activeProduct.description}
              </p>

              <div className="mt-5">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-3">
                  What is included
                </h3>
                <ul className="space-y-2">
                  {activeProduct.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5 text-sm text-[#101B3D]">
                      <CheckCircle2
                        className="w-4 h-4 text-[#12C8D5] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-2xl font-bold text-[#101B3D] tabular-nums">
                    ${activeProduct.priceUsd}
                  </span>
                  {activeProduct.compareAtPriceUsd &&
                    activeProduct.compareAtPriceUsd > activeProduct.priceUsd && (
                      <span className="font-mono text-sm text-slate-400 line-through tabular-nums">
                        ${activeProduct.compareAtPriceUsd}
                      </span>
                    )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(activeProduct);
                    setActiveProduct(null);
                    setConfirmedOrder(null);
                    setCartOpen(true);
                  }}
                  className="px-6 py-3 text-sm font-semibold text-white bg-[#7047EB] rounded-lg hover:bg-[#5E38D6] transition-colors cursor-pointer"
                >
                  Add to Cart &amp; Checkout
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cart & Checkout Drawer */}
      {cartOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cart-drawer-title"
          className="fixed inset-0 z-50 flex justify-end bg-[#101B3D]/60 backdrop-blur-xs"
          onClick={() => setCartOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 id="cart-drawer-title" className="font-display text-lg font-bold text-[#101B3D]">
                Your Cart ({itemCount})
              </h2>
              <button
                type="button"
                aria-label="Close cart drawer"
                onClick={() => setCartOpen(false)}
                className="p-2 text-slate-500 hover:text-[#101B3D] rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {confirmedOrder ? (
                <div role="status" className="text-center py-8">
                  <CheckCircle2 className="w-12 h-12 text-[#12C8D5] mx-auto mb-3" />
                  <h3 className="font-display text-xl font-bold text-[#101B3D]">
                    Order Request Received
                  </h3>
                  <p className="font-mono text-sm font-semibold text-[#7047EB] mt-2">
                    Reference: {confirmedOrder}
                  </p>
                  <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                    Thank you! Our team has logged your order request and will send your invoice and digital download link to{' '}
                    <span className="font-medium text-[#101B3D]">{customerEmail}</span> shortly.
                  </p>
                  <div className="mt-6 flex flex-col gap-2.5">
                    {user && (
                      <button
                        type="button"
                        onClick={() => {
                          setCartOpen(false);
                          onNavigate('/login');
                        }}
                        className="w-full py-2.5 text-sm font-semibold text-white bg-[#101B3D] rounded-lg hover:bg-[#172554] cursor-pointer"
                      >
                        View My Orders
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmedOrder(null);
                        setCartOpen(false);
                      }}
                      className="w-full py-2.5 text-sm font-semibold text-[#101B3D] border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                    >
                      Continue Browsing
                    </button>
                  </div>
                </div>
              ) : cart.length === 0 ? (
                <div className="py-16 text-center">
                  <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto mb-3" aria-hidden="true" />
                  <p className="text-sm font-semibold text-[#101B3D]">Your cart is empty</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Add an SEO audit kit, template pack, or growth bundle to get started.
                  </p>
                </div>
              ) : (
                <>
                  <div className="divide-y divide-slate-100">
                    {cart.map((item) => (
                      <div key={item.product.id} className="py-3.5 flex gap-3.5">
                        <div className="w-16 h-12 rounded-lg bg-slate-100 overflow-hidden shrink-0">
                          <SmartImage
                            src={item.product.imageUrl || ''}
                            alt={item.product.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-semibold text-[#101B3D] truncate">
                            {item.product.name}
                          </div>
                          <div className="font-mono text-xs text-slate-500 tabular-nums mt-0.5">
                            ${item.product.priceUsd} each
                          </div>
                          <div className="mt-2 flex items-center gap-2">
                            <button
                              type="button"
                              aria-label={`Decrease quantity for ${item.product.name}`}
                              onClick={() => onUpdateQty(item.product.id, -1)}
                              className="w-6 h-6 rounded border border-slate-300 flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="font-mono text-xs font-semibold w-5 text-center tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase quantity for ${item.product.name}`}
                              onClick={() => onUpdateQty(item.product.id, 1)}
                              className="w-6 h-6 rounded border border-slate-300 flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Remove ${item.product.name}`}
                              onClick={() => onRemoveItem(item.product.id)}
                              className="ml-auto p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#101B3D]">Subtotal</span>
                    <span className="font-mono text-xl font-bold text-[#101B3D] tabular-nums">
                      ${subtotal.toFixed(2)}
                    </span>
                  </div>

                  <form id="store-checkout-form" onSubmit={handleCheckout} noValidate className="space-y-3 pt-2">
                    {/* Honeypot */}
                    <input
                      type="text"
                      name="website_url"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                      className="hidden"
                      aria-hidden="true"
                    />

                    <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Order Request Details
                    </div>
                    <p className="text-xs text-slate-500">
                      No online card is charged here. Submit your request and we email your invoice &amp; instant download access.
                    </p>

                    <div>
                      <label htmlFor="ord-name" className="block text-xs font-medium text-[#101B3D] mb-1">
                        Full Name *
                      </label>
                      <input
                        id="ord-name"
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 text-[#101B3D] focus:outline-none focus:ring-2 focus:ring-[#7047EB]"
                      />
                      {errors.customerName && (
                        <p className="text-xs text-rose-600 mt-1">{errors.customerName}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="ord-email" className="block text-xs font-medium text-[#101B3D] mb-1">
                        Email Address *
                      </label>
                      <input
                        id="ord-email"
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="you@company.com"
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 text-[#101B3D] focus:outline-none focus:ring-2 focus:ring-[#7047EB]"
                      />
                      {errors.customerEmail && (
                        <p className="text-xs text-rose-600 mt-1">{errors.customerEmail}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="ord-phone" className="block text-xs font-medium text-[#101B3D] mb-1">
                          Phone
                        </label>
                        <input
                          id="ord-phone"
                          type="tel"
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          placeholder="+91 ..."
                          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 text-[#101B3D] focus:outline-none focus:ring-2 focus:ring-[#7047EB]"
                        />
                      </div>
                      <div>
                        <label htmlFor="ord-company" className="block text-xs font-medium text-[#101B3D] mb-1">
                          Company
                        </label>
                        <input
                          id="ord-company"
                          type="text"
                          value={company}
                          onChange={(e) => setCompany(e.target.value)}
                          placeholder="Optional"
                          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 text-[#101B3D] focus:outline-none focus:ring-2 focus:ring-[#7047EB]"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="ord-notes" className="block text-xs font-medium text-[#101B3D] mb-1">
                        Notes (optional)
                      </label>
                      <textarea
                        id="ord-notes"
                        rows={2}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Share your website URL or billing preference."
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 text-[#101B3D] focus:outline-none focus:ring-2 focus:ring-[#7047EB]"
                      />
                    </div>

                    {(errors.form || submitError) && (
                      <p role="alert" className="text-xs text-rose-600 font-medium">
                        {errors.form || submitError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full inline-flex items-center justify-center gap-2 py-3 text-sm font-semibold text-white bg-[#7047EB] rounded-lg hover:bg-[#5E38D6] disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                      Place Order Request (${subtotal.toFixed(2)})
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
