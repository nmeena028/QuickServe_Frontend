import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Edit2, Trash2, X, Upload } from 'lucide-react';
import { menuApi } from '../../api/menuApi';
import { categoryApi } from '../../api/categoryApi';
import { restaurantApi } from '../../api/restaurantApi';
import { useToast } from '../../context/ToastContext';

export default function AdminMenuPage() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [page, setPage] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    imageUrl: '',
    categoryId: '',
    veg: true,
    available: true,
    featured: false,
    preparationTimeMinutes: 15,
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoryApi.list(false),
  });

  const { data: menuPage, isLoading } = useQuery({
    queryKey: ['menu', search, categoryId, page],
    queryFn: () => menuApi.list({ search: search || undefined, categoryId: categoryId || undefined, page, size: 12 }),
  });

  const saveMutation = useMutation({
    mutationFn: (payload) => (editing ? menuApi.update(editing.id, payload) : menuApi.create(payload)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['menu'] });
      setModalOpen(false);
      showToast(editing ? 'Menu item updated' : 'Menu item created');
    },
    onError: (err) => showToast(err.message, 'error'),
  });

  const toggleMutation = useMutation({
    mutationFn: (id) => menuApi.toggleAvailability(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['menu'] });
      showToast('Availability updated');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => menuApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['menu'] });
      showToast('Item deleted');
    },
    onError: (err) => showToast(err.message, 'error'),
  });

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: '',
      description: '',
      price: '',
      imageUrl: '',
      categoryId: categories[0]?.id || '',
      veg: true,
      available: true,
      featured: false,
      preparationTimeMinutes: 15,
    });
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      name: item.name,
      description: item.description || '',
      price: item.price,
      imageUrl: item.imageUrl || '',
      categoryId: item.categoryId,
      veg: item.veg,
      available: item.available,
      featured: item.featured,
      preparationTimeMinutes: item.preparationTimeMinutes || 15,
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await restaurantApi.uploadImage(file);
      setForm((f) => ({ ...f, imageUrl: url }));
      showToast('Image uploaded');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    saveMutation.mutate({
      ...form,
      price: Number(form.price),
      categoryId: Number(form.categoryId),
      preparationTimeMinutes: Number(form.preparationTimeMinutes),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Menu Management</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Manage dishes, prices, veg/non-veg tags, and availability</p>
        </div>
        <button onClick={openCreate} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold">
          <Plus className="w-4 h-4" /> Add Dish
        </button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search dishes..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0); }}
            className="pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          />
        </div>
        <select
          value={categoryId}
          onChange={(e) => { setCategoryId(e.target.value); setPage(0); }}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
        >
          <option value="">All Categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {isLoading && <p className="text-sm text-slate-400">Loading menu...</p>}
        {(menuPage?.content || []).map((item) => (
          <div key={item.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col">
            <img
              src={item.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=60'}
              alt={item.name}
              className="h-40 w-full object-cover"
            />
            <div className="p-4 flex-1 flex flex-col gap-2">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-base">{item.name}</h3>
                <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${item.veg ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                  {item.veg ? 'VEG' : 'NON-VEG'}
                </span>
              </div>
              <p className="text-xs text-slate-500 line-clamp-2">{item.description}</p>
              <div className="mt-auto pt-3 flex items-center justify-between">
                <span className="font-bold text-orange-500">₹{item.price}</span>
                <button
                  onClick={() => toggleMutation.mutate(item.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${item.available ? 'bg-emerald-500/10 text-emerald-600' : 'bg-slate-200 text-slate-600'}`}
                >
                  {item.available ? 'Available' : 'Unavailable'}
                </button>
              </div>
              <div className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button onClick={() => openEdit(item)} className="flex-1 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium flex items-center justify-center gap-1">
                  <Edit2 className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  onClick={() => { if (window.confirm(`Delete ${item.name}?`)) deleteMutation.mutate(item.id); }}
                  className="px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-600 text-xs"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setModalOpen(false)}>
          <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold">{editing ? 'Edit Dish' : 'Add Dish'}</h2>
              <button type="button" onClick={() => setModalOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <input required placeholder="Dish Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
            <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" rows={2} />
            <div className="grid grid-cols-2 gap-3">
              <input required type="number" step="0.01" placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
              <select required value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm">
                <option value="">Select Category</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="flex gap-2 items-center">
              <input placeholder="Image URL" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm" />
              <label className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium cursor-pointer flex items-center gap-1">
                <Upload className="w-4 h-4" /> Upload
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              </label>
            </div>
            <div className="flex flex-wrap gap-4 text-sm">
              <label className="flex items-center gap-2"><input type="checkbox" checked={form.veg} onChange={(e) => setForm({ ...form, veg: e.target.checked })} /> Veg</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={form.available} onChange={(e) => setForm({ ...form, available: e.target.checked })} /> Available</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} /> Featured</label>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border text-sm">Cancel</button>
              <button type="submit" disabled={saveMutation.isPending} className="px-4 py-2 rounded-xl bg-orange-500 text-white text-sm font-semibold">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
