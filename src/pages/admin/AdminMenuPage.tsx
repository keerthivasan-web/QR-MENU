import React, { useState } from 'react';
import { Plus, Search, Edit2, Trash2, Eye, EyeOff, Check, X } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { menuService } from '../../services/menuService';
import { formatCurrency, getLocalizedText } from '../../i18n/utils';
import type { MenuItem, DietaryType } from '../../types';

export const AdminMenuPage: React.FC = () => {
  const [items, setItems] = useState<MenuItem[]>(menuService.getMenuItems('all'));
  const categories = menuService.getCategories();
  const [search, setSearch] = useState('');
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [nameEn, setNameEn] = useState('');
  const [nameTa, setNameTa] = useState('');
  const [nameHi, setNameHi] = useState('');
  const [descEn, setDescEn] = useState('');
  const [price, setPrice] = useState('');
  const [discountPrice, setDiscountPrice] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [dietaryType, setDietaryType] = useState<DietaryType>('VEG');
  const [prepTime, setPrepTime] = useState('15');
  const [imageUrl, setImageUrl] = useState('');

  const refreshList = () => {
    setItems([...menuService.getMenuItems('all')]);
  };

  const handleOpenAdd = () => {
    setEditingItem(null);
    setNameEn('');
    setNameTa('');
    setNameHi('');
    setDescEn('');
    setPrice('');
    setDiscountPrice('');
    setCategoryId(categories[0]?.id || '');
    setDietaryType('VEG');
    setPrepTime('15');
    setImageUrl('https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&h=400&fit=crop');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (dish: MenuItem) => {
    setEditingItem(dish);
    setNameEn(dish.name.en || '');
    setNameTa(dish.name.ta || '');
    setNameHi(dish.name.hi || '');
    setDescEn(dish.description.en || '');
    setPrice(String(dish.price));
    setDiscountPrice(dish.discounted_price ? String(dish.discounted_price) : '');
    setCategoryId(dish.category_id);
    setDietaryType(dish.dietary_type);
    setPrepTime(String(dish.preparation_time_minutes));
    setImageUrl(dish.image_url);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameEn || !price) {
      alert('Please provide name and price.');
      return;
    }

    const payload: Partial<MenuItem> = {
      name: {
        en: nameEn.trim(),
        ta: nameTa.trim() || nameEn.trim(),
        hi: nameHi.trim() || nameEn.trim(),
      },
      description: {
        en: descEn.trim() || nameEn.trim(),
        ta: descEn.trim(),
        hi: descEn.trim(),
      },
      price: parseFloat(price),
      discounted_price: discountPrice ? parseFloat(discountPrice) : undefined,
      category_id: categoryId,
      dietary_type: dietaryType,
      preparation_time_minutes: parseInt(prepTime) || 15,
      image_url: imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&h=400&fit=crop',
    };

    if (editingItem) {
      menuService.updateMenuItem(editingItem.id, payload);
    } else {
      const newItem: MenuItem = {
        id: `m-custom-${Date.now()}`,
        restaurant_id: 'a1111111-1111-1111-1111-111111111111',
        is_available: true,
        is_sold_out: false,
        spicy_level: 1,
        allergens: [],
        sort_order: items.length + 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        ...(payload as any),
      };
      menuService.createMenuItem(newItem);
    }

    setIsModalOpen(false);
    refreshList();
  };

  const filtered = items.filter((dish) =>
    dish.name.en.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout title="Menu Management">
      <div className="space-y-5">
        {/* Actions bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal/40" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search dishes by name..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-cream-400 bg-white text-xs text-charcoal focus:outline-none focus:border-forest-800"
            />
          </div>

          <button
            onClick={handleOpenAdd}
            className="px-4 py-2 rounded-xl bg-forest-800 hover:bg-forest-700 text-cream-100 font-bold text-xs flex items-center gap-1.5 shadow"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Dish</span>
          </button>
        </div>

        {/* Dishes Table */}
        <div className="bg-white rounded-2xl border border-cream-400 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-cream-100 border-b border-cream-400 text-charcoal/70 uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="p-3.5">Dish</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5">Price</th>
                  <th className="p-3.5">Type</th>
                  <th className="p-3.5">Sold Out?</th>
                  <th className="p-3.5">Active</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-300">
                {filtered.map((dish) => {
                  const cat = categories.find((c) => c.id === dish.category_id);
                  return (
                    <tr key={dish.id} className="hover:bg-cream-50 transition-colors">
                      <td className="p-3.5 flex items-center space-x-3">
                        <img
                          src={dish.image_url}
                          alt={dish.name.en}
                          className="w-10 h-10 rounded-lg object-cover"
                        />
                        <div>
                          <span className="font-semibold text-forest-900 block">{dish.name.en}</span>
                          <span className="text-[10px] text-charcoal/50">{dish.name.ta}</span>
                        </div>
                      </td>
                      <td className="p-3.5 text-charcoal/70">{cat ? cat.name.en : 'General'}</td>
                      <td className="p-3.5">
                        <span className="font-bold text-forest-900">
                          {formatCurrency(dish.discounted_price ?? dish.price)}
                        </span>
                        {dish.discounted_price && (
                          <span className="text-[10px] text-charcoal/40 line-through block">
                            {formatCurrency(dish.price)}
                          </span>
                        )}
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            dish.dietary_type === 'VEG' || dish.dietary_type === 'VEGAN'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {dish.dietary_type}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <button
                          onClick={() => {
                            menuService.toggleSoldOut(dish.id, !dish.is_sold_out);
                            refreshList();
                          }}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            dish.is_sold_out
                              ? 'bg-red-100 text-red-700'
                              : 'bg-cream-300 text-charcoal/70'
                          }`}
                        >
                          {dish.is_sold_out ? 'SOLD OUT' : 'In Stock'}
                        </button>
                      </td>
                      <td className="p-3.5">
                        <button
                          onClick={() => {
                            menuService.toggleAvailability(dish.id, !dish.is_available);
                            refreshList();
                          }}
                          className="p-1.5 rounded-lg text-charcoal/60 hover:bg-cream-200"
                        >
                          {dish.is_available ? <Eye className="w-4 h-4 text-green-600" /> : <EyeOff className="w-4 h-4 text-charcoal/40" />}
                        </button>
                      </td>
                      <td className="p-3.5 text-right space-x-1">
                        <button
                          onClick={() => handleOpenEdit(dish)}
                          className="p-1.5 rounded-lg text-forest-700 hover:bg-forest-50"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Delete ${dish.name.en}?`)) {
                              menuService.deleteMenuItem(dish.id);
                              refreshList();
                            }
                          }}
                          className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add / Edit Dish Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-base text-forest-900">
                {editingItem ? 'Edit Dish' : 'Add New Dish'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 rounded-full text-charcoal/60">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold mb-1">Name (English) *</label>
                <input
                  type="text"
                  required
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-cream-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Name (Tamil / தமிழ்)</label>
                  <input
                    type="text"
                    value={nameTa}
                    onChange={(e) => setNameTa(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-cream-400"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Name (Hindi / हिंदी)</label>
                  <input
                    type="text"
                    value={nameHi}
                    onChange={(e) => setNameHi(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-cream-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-cream-400"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Discount Price (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={discountPrice}
                    onChange={(e) => setDiscountPrice(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-cream-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Category</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-cream-400 bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name.en}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Dietary Type</label>
                  <select
                    value={dietaryType}
                    onChange={(e) => setDietaryType(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl border border-cream-400 bg-white"
                  >
                    <option value="VEG">VEG (Vegetarian)</option>
                    <option value="NON_VEG">NON_VEG (Meat / Poultry)</option>
                    <option value="VEGAN">VEGAN (Plant-based)</option>
                    <option value="EGG">EGG</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Image URL</label>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-cream-400"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Description (English)</label>
                <textarea
                  rows={2}
                  value={descEn}
                  onChange={(e) => setDescEn(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-cream-400"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-charcoal/70 hover:bg-cream-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-forest-800 text-cream-100 font-bold shadow"
                >
                  Save Dish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};
