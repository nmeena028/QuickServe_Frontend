import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ShoppingBag, Search, Plus, Minus, X, UtensilsCrossed } from 'lucide-react';
import { publicApi } from '../../api/publicApi';
import { useToast } from '../../context/ToastContext';

export default function CustomerMenuPage() {
  const { qrToken } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [vegOnly, setVegOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [cartOpen, setCartOpen] = useState(false);

  const [customizingProduct, setCustomizingProduct] = useState(null);
  const [selectedSizeId, setSelectedSizeId] = useState(null);
  const [selectedAddonIds, setSelectedAddonIds] = useState([]);
  const [specialInstructions, setSpecialInstructions] = useState('');

  const [customerName, setCustomerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CASH');

  const { data: menuData, isLoading, error } = useQuery({
    queryKey: ['qrMenu', qrToken],
    queryFn: () => publicApi.loadQrMenu(qrToken),
  });

  useEffect(() => {
    if (menuData?.guestSessionToken) {
      localStorage.setItem('guestSessionToken', menuData.guestSessionToken);
    }
  }, [menuData]);

  const { data: cart } = useQuery({
    queryKey: ['guestCart', qrToken],
    queryFn: () => publicApi.getCart(qrToken),
    enabled: !!menuData,
  });

  const addMutation = useMutation({
    mutationFn: (payload) => publicApi.addCartItem(qrToken, payload),
    onSuccess: (updatedCart) => {
      queryClient.setQueryData(['guestCart', qrToken], updatedCart);
      setCustomizingProduct(null);
      showToast('Added to cart');
    },
    onError: (err) => showToast(err.message, 'error'),
  });

  const updateQtyMutation = useMutation({
    mutationFn: ({ itemId, quantity }) => publicApi.updateCartItem(qrToken, itemId, quantity),
    onSuccess: (updatedCart) => queryClient.setQueryData(['guestCart', qrToken], updatedCart),
    onError: (err) => showToast(err.message, 'error'),
  });

  const discountMutation = useMutation({
    mutationFn: (code) => publicApi.applyDiscount(qrToken, code),
    onSuccess: (updatedCart) => {
      queryClient.setQueryData(['guestCart', qrToken], updatedCart);
      showToast('Promo code applied');
    },
    onError: (err) => showToast(err.message, 'error'),
  });

  const orderMutation = useMutation({
    mutationFn: (payload) => publicApi.placeOrder(qrToken, payload),
    onSuccess: async (order) => {
      queryClient.invalidateQueries({ queryKey: ['guestCart', qrToken] });
      if (order.paymentMethod === 'RAZORPAY' && menuData?.razorpayEnabled) {
        try {
          const rzpOrder = await publicApi.initiateRazorpay(order.orderNumber, order.guestAccessToken);
          showToast(`Razorpay order ${rzpOrder.razorpayOrderId} created. Complete payment on tracking page.`, 'info');
        } catch (err) {
          showToast(err.message || 'Online payment initiation failed', 'error');
        }
      } else {
        showToast('Order created! Please pay at the cash counter.');
      }
      navigate(`/track/${order.orderNumber}?token=${order.guestAccessToken}`);
    },
    onError: (err) => showToast(err.message, 'error'),
  });

  const openCustomize = (product) => {
    const hasCustom = (product.sizes?.length || 0) > 0 || (product.addons?.length || 0) > 0;
    if (!hasCustom) {
      addMutation.mutate({ productId: product.id, quantity: 1 });
      return;
    }
    const defaultSize = product.sizes?.find((s) => s.defaultSize) || product.sizes?.[0];
    setSelectedSizeId(defaultSize?.id || null);
    setSelectedAddonIds([]);
    setSpecialInstructions('');
    setCustomizingProduct(product);
  };

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center text-sm text-slate-400">Loading restaurant menu...</div>;
  }

  if (error || !menuData) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-center">
        <div className="space-y-3">
          <h1 className="text-2xl font-bold">Invalid or Expired QR Code</h1>
          <p className="text-sm text-slate-500">{error?.message || 'Please scan a valid table QR code.'}</p>
        </div>
      </div>
    );
  }

  const filteredProducts = (menuData.products || []).filter((p) => {
    if (selectedCategory !== 'ALL' && p.categoryId !== Number(selectedCategory)) return false;
    if (vegOnly && !p.veg) return false;
    if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-24">
      <header className="sticky top-0 z-20 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-500 text-white flex items-center justify-center">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-base leading-tight">{menuData.restaurant.name}</h1>
              <span className="text-xs text-orange-500 font-semibold">Digital QR Menu</span>
            </div>
          </div>

          <button
            onClick={() => setCartOpen(true)}
            className="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-orange-500 text-white text-sm font-semibold"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Cart ({cart?.totalItems || 0})</span>
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        <div className="flex flex-wrap gap-3 items-center justify-between">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search dishes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
            />
          </div>
          <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm cursor-pointer">
            <input type="checkbox" checked={vegOnly} onChange={(e) => setVegOnly(e.target.checked)} />
            <span>Veg Only</span>
          </label>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setSelectedCategory('ALL')}
            className={`px-4 py-1.5 rounded-full text-sm font-medium shrink-0 ${selectedCategory === 'ALL' ? 'bg-orange-500 text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'}`}
          >
            All
          </button>
          {menuData.categories?.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedCategory(String(c.id))}
              className={`px-4 py-1.5 rounded-full text-sm font-medium shrink-0 ${selectedCategory === String(c.id) ? 'bg-orange-500 text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'}`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((p) => (
            <div key={p.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col">
              <img
                src={p.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=60'}
                alt={p.name}
                className="h-44 w-full object-cover"
              />
              <div className="p-4 flex-1 flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold">{p.name}</h3>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${p.veg ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                    {p.veg ? 'VEG' : 'NON-VEG'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 line-clamp-2">{p.description}</p>
                <div className="mt-auto pt-3 flex items-center justify-between">
                  <span className="font-bold text-lg text-orange-500">₹{p.price}</span>
                  <button
                    onClick={() => openCustomize(p)}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {customizingProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setCustomizingProduct(null)}>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold">{customizingProduct.name}</h2>
              <button onClick={() => setCustomizingProduct(null)}><X className="w-5 h-5" /></button>
            </div>
            {customizingProduct.sizes?.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase text-slate-500">Select Size</p>
                {customizingProduct.sizes.map((s) => (
                  <label key={s.id} className="flex items-center justify-between text-sm p-2 rounded-xl border border-slate-200 dark:border-slate-700">
                    <span className="flex items-center gap-2">
                      <input type="radio" name="size" checked={selectedSizeId === s.id} onChange={() => setSelectedSizeId(s.id)} />
                      {s.name}
                    </span>
                    <span>+₹{s.priceAdjustment}</span>
                  </label>
                ))}
              </div>
            )}
            {customizingProduct.addons?.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase text-slate-500">Add-ons</p>
                {customizingProduct.addons.map((a) => (
                  <label key={a.id} className="flex items-center justify-between text-sm p-2 rounded-xl border border-slate-200 dark:border-slate-700">
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedAddonIds.includes(a.id)}
                        onChange={(e) =>
                          setSelectedAddonIds((prev) =>
                            e.target.checked ? [...prev, a.id] : prev.filter((id) => id !== a.id)
                          )
                        }
                      />
                      {a.name}
                    </span>
                    <span>+₹{a.price}</span>
                  </label>
                ))}
              </div>
            )}
            <input
              placeholder="Special instructions (e.g. less spicy)"
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
            <button
              onClick={() =>
                addMutation.mutate({
                  productId: customizingProduct.id,
                  sizeId: selectedSizeId,
                  addonIds: selectedAddonIds,
                  quantity: 1,
                  specialInstructions,
                })
              }
              className="w-full py-2.5 rounded-xl bg-orange-500 text-white font-semibold text-sm"
            >
              Add to Cart
            </button>
          </div>
        </div>
      )}

      {cartOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex justify-end" onClick={() => setCartOpen(false)}>
          <div className="w-full max-w-md bg-white dark:bg-slate-900 h-full flex flex-col p-6 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-lg font-bold">Your Cart</h2>
              <button onClick={() => setCartOpen(false)}><X className="w-5 h-5" /></button>
            </div>

            <div className="flex-1 py-4 space-y-3 overflow-y-auto">
              {(cart?.items || []).map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate">{item.productName}</p>
                    {item.sizeName && <p className="text-xs text-slate-500">{item.sizeName}</p>}
                    <p className="text-xs font-semibold text-orange-500">₹{item.lineTotal}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => updateQtyMutation.mutate({ itemId: item.id, quantity: item.quantity - 1 })} className="p-1 rounded-lg border"><Minus className="w-3.5 h-3.5" /></button>
                    <span className="text-sm font-semibold">{item.quantity}</span>
                    <button onClick={() => updateQtyMutation.mutate({ itemId: item.id, quantity: item.quantity + 1 })} className="p-1 rounded-lg border"><Plus className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              ))}
              {!cart?.items?.length && <p className="text-center text-sm text-slate-400 py-10">Your cart is empty.</p>}
            </div>

            {cart?.items?.length > 0 && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (orderMutation.isPending) return;
                  const idempotencyKey = typeof crypto !== 'undefined' && crypto.randomUUID
                    ? crypto.randomUUID()
                    : `idem-${Date.now()}-${Math.random()}`;
                  orderMutation.mutate({ customerName, phoneNumber, notes, paymentMethod, idempotencyKey });
                }}
                className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3"
              >
                <div className="flex gap-2">
                  <input placeholder="Promo code (WELCOME10)" value={promoCode} onChange={(e) => setPromoCode(e.target.value)} className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs" />
                  <button type="button" onClick={() => discountMutation.mutate(promoCode)} className="px-3 py-2 rounded-xl border text-xs font-semibold">Apply</button>
                </div>

                <div className="text-sm space-y-1">
                  <div className="flex justify-between"><span>Subtotal</span><span>₹{cart.subtotal}</span></div>
                  <div className="flex justify-between"><span>Discount</span><span>-₹{cart.discountAmount}</span></div>
                  <div className="flex justify-between"><span>Tax ({cart.taxRate}%)</span><span>₹{cart.taxAmount}</span></div>
                  <div className="flex justify-between font-bold text-base"><span>Total</span><span className="text-orange-500">₹{cart.totalAmount}</span></div>
                </div>

                <input required placeholder="Your Name" value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
                <input required placeholder="Phone Number" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
                <input placeholder="Order notes (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />

                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase text-slate-500">Payment Method</p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('CASH')}
                      className={`p-2.5 rounded-xl border text-xs font-semibold text-left ${
                        paymentMethod === 'CASH'
                          ? 'border-orange-500 bg-orange-500/10 text-orange-600 dark:text-orange-400'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      Pay at Counter (Cash)
                    </button>
                    <button
                      type="button"
                      disabled={!menuData.razorpayEnabled}
                      onClick={() => setPaymentMethod('RAZORPAY')}
                      className={`p-2.5 rounded-xl border text-xs font-semibold text-left disabled:opacity-40 ${
                        paymentMethod === 'RAZORPAY'
                          ? 'border-orange-500 bg-orange-500/10 text-orange-600 dark:text-orange-400'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      Pay Online (Razorpay)
                    </button>
                  </div>
                </div>

                <button type="submit" disabled={orderMutation.isPending} className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm">
                  {orderMutation.isPending ? 'Placing Order...' : `Place Order • ₹${cart.totalAmount}`}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
