"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
type Product = {
  id: number;
  name: string;
  english: string;
  category: string;
  location: string;
  unit: string;
  stock: number;
  minimum: number;
  target: number;
};

const locations = [
  "Sushi Bar",
  "Kitchen",
  "Freezer",
  "Dry Storage",
  "Walk-in Cooler",
  "Beverage Storage",
];

const categories = [
  "魚類", "海鮮", "肉類", "蔬菜", "水果",
  "乾貨", "調味料", "飲品", "其他",
];

const units = [
  "kg", "g", "盒", "隻", "條", "包",
  "袋", "瓶", "罐", "桶", "個",
];

const initialProducts: Product[] = [
  {
    id: 1,
    name: "北海道馬糞海膽",
    english: "Hokkaido Uni",
    category: "海鮮",
    location: "Sushi Bar",
    unit: "盒",
    stock: 8,
    minimum: 5,
    target: 12,
  },
  {
    id: 2,
    name: "本鮪中腹",
    english: "Bluefin Chutoro",
    category: "魚類",
    location: "Sushi Bar",
    unit: "kg",
    stock: 4.5,
    minimum: 3,
    target: 8,
  },
  {
    id: 3,
    name: "日本真鯛",
    english: "Madai",
    category: "魚類",
    location: "Walk-in Cooler",
    unit: "kg",
    stock: 6,
    minimum: 4,
    target: 10,
  },
  {
    id: 4,
    name: "松葉蟹",
    english: "Matsuba Crab",
    category: "海鮮",
    location: "Freezer",
    unit: "隻",
    stock: 12,
    minimum: 8,
    target: 20,
  },
  {
    id: 5,
    name: "日本米",
    english: "Japanese Rice",
    category: "乾貨",
    location: "Dry Storage",
    unit: "袋",
    stock: 15,
    minimum: 5,
    target: 20,
  },
];

const emptyForm = {
  name: "",
  english: "",
  category: "魚類",
  location: "Sushi Bar",
  unit: "kg",
  stock: "0",
  minimum: "0",
  target: "0",
};

const inputClass =
  "w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-3 text-base outline-none focus:border-slate-500";

export default function Home() {
  const [products, setProducts] =
    useState<Product[]>(initialProducts);
const [isLoaded, setIsLoaded] = useState(false);
  

  const [location, setLocation] =
    useState("All Locations");

  const [search, setSearch] = useState("");

  const [category, setCategory] =
    useState("全部分類");

  const [showForm, setShowForm] = useState(false);

  const [editingId, setEditingId] =
    useState<number | null>(null);

  const [form, setForm] = useState(emptyForm);

  const [message, setMessage] = useState("");

  useEffect(() => {
  async function loadProducts() {
    const { data, error } = await supabase
      .from("inventory_items")
      .select("*")
      .order("legacy_id", { ascending: true });

    if (error) {
      console.error("讀取雲端庫存失敗：", error);
      alert("雲端庫存讀取失敗，請重新整理網站。");
      return;
    }

    const cloudProducts: Product[] = (data || []).map((item) => ({
      id: item.legacy_id,
      name: item.name,
      english: item.english_name || "",
      category: item.category || "",
      location: item.location || "",
      unit: item.unit || "pcs",
      stock: Number(item.quantity) || 0,
      minimum: Number(item.min_quantity) || 0,
      target: Number(item.target_quantity) || 0,
    }));

    setProducts(cloudProducts);
    setIsLoaded(true);
  }

  loadProducts();
}, []);
  useEffect(() => {
  if (!isLoaded) return;

  async function saveProducts() {
    const cloudProducts = products.map((product) => ({
      legacy_id: product.id,
      name: product.name,
      english_name: product.english,
      category: product.category,
      location: product.location,
      unit: product.unit,
      quantity: product.stock,
      min_quantity: product.minimum,
      target_quantity: product.target,
    }));

    if (cloudProducts.length === 0) return;

    const { error } = await supabase
      .from("inventory_items")
      .upsert(cloudProducts, { onConflict: "legacy_id" });

    if (error) {
      console.error("雲端儲存失敗：", error);
    }
  }

  saveProducts();
}, [products, isLoaded]);

  const filtered = products.filter((p) => {
    const matchLocation =
      location === "All Locations" ||
      p.location === location;

    const matchCategory =
      category === "全部分類" ||
      p.category === category;

    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.english.toLowerCase().includes(search.toLowerCase());

    return matchLocation && matchCategory && matchSearch;
  });

  const lowStock = products.filter(
    (p) => p.stock <= p.minimum
  ).length;

  function showMessage(text: string) {
    setMessage(text);
    window.setTimeout(() => setMessage(""), 2000);
  }

  // 直接加減庫存
  function adjustStock(id: number, amount: number) {
    setProducts((current) =>
      current.map((p) => {
        if (p.id !== id) return p;

        const newStock = Math.max(
          0,
          Number((p.stock + amount).toFixed(2))
        );

        return {
          ...p,
          stock: newStock,
        };
      })
    );

    showMessage(
      amount > 0 ? "庫存已增加 1" : "庫存已減少 1"
    );
  }

  function openNewForm() {
    setEditingId(null);
    setForm(emptyForm);
    setMessage("");
    setShowForm(true);
  }

  function openEditForm(product: Product) {
    setEditingId(product.id);

    setForm({
      name: product.name,
      english: product.english,
      category: product.category,
      location: product.location,
      unit: product.unit,
      stock: String(product.stock),
      minimum: String(product.minimum),
      target: String(product.target),
    });

    setMessage("");
    setShowForm(true);
  }

  function saveProduct() {
    if (!form.name.trim()) {
      showMessage("請輸入產品中文名稱");
      return;
    }

    const stock = Number(form.stock);
    const minimum = Number(form.minimum);
    const target = Number(form.target);

    if (
      !Number.isFinite(stock) ||
      !Number.isFinite(minimum) ||
      !Number.isFinite(target) ||
      stock < 0 ||
      minimum < 0 ||
      target < 0
    ) {
      showMessage("庫存數量必須是有效的非負數字");
      return;
    }

    if (target < minimum) {
      showMessage("目標庫存不能低於最低庫存");
      return;
    }

    const product: Product = {
      id: editingId ?? Date.now(),
      name: form.name.trim(),
      english: form.english.trim(),
      category: form.category,
      location: form.location,
      unit: form.unit,
      stock,
      minimum,
      target,
    };

    if (editingId !== null) {
      setProducts((current) =>
        current.map((p) =>
          p.id === editingId ? product : p
        )
      );

      setShowForm(false);
      showMessage("產品資料已更新");
    } else {
      setProducts((current) => [...current, product]);

      setShowForm(false);
      showMessage("新產品已新增");
    }
  }

async function deleteProduct(id: number) {
  if (!window.confirm("確定要刪除這項產品嗎？")) return;

  const { error } = await supabase
    .from("inventory_items")
    .delete()
    .eq("legacy_id", id);

  if (error) {
    console.error("Delete failed:", error);
    alert("雲端刪除失敗：" + error.message);
    return;
  }

  setProducts((current) =>
    current.filter((p) => p.id !== id)
  );

  showMessage("產品已刪除");
}

  function ProductStatus({
    product,
  }: {
    product: Product;
  }) {
    const low = product.stock <= product.minimum;

    return (
      <span
        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
          low
            ? "bg-red-50 text-red-600"
            : "bg-green-50 text-green-700"
        }`}
      >
        {low ? "庫存不足" : "正常"}
      </span>
    );
  }

  return (
    <main className="min-h-[100dvh] w-full overflow-x-clip bg-slate-100 text-slate-800">

      <div className="flex min-h-[100dvh] w-full">

        {/* Sidebar */}

        <aside className="hidden w-60 shrink-0 bg-slate-950 p-6 text-white md:block">

          <div className="mb-10">
            <div className="text-xl font-bold tracking-wider">
              TSUKIJI
            </div>

            <div className="mt-1 text-xs tracking-widest text-slate-400">
              INVENTORY MANAGEMENT
            </div>
          </div>

          <div className="mb-3 text-xs text-slate-500">
            MAIN MENU
          </div>

          <div className="rounded-lg bg-slate-800 px-4 py-3 text-sm">
            ▦　存貨總覽
          </div>

          <div className="mt-2 rounded-lg px-4 py-3 text-sm text-slate-400">
            ⇄　庫存紀錄
          </div>

          <div className="mt-2 rounded-lg bg-slate-800 px-4 py-3 text-sm">
            ▤　產品管理
          </div>

          <div className="mt-2 rounded-lg px-4 py-3 text-sm text-slate-400">
            ♧　供應商
          </div>

          <div className="mt-2 rounded-lg px-4 py-3 text-sm text-slate-400">
            ⚙　系統設定
          </div>

          <div className="mt-16 border-t border-slate-800 pt-5 text-xs text-slate-500">
            TSUKIJI RESTAURANT
            <br />
            Inventory System v1.0
          </div>

        </aside>

        {/* Main */}

        <section className="min-w-0 flex-1">

          <div className="mx-auto w-full max-w-[1500px] px-4 py-5 sm:px-6 sm:py-7 lg:px-9">

            {/* Header */}

            <header className="mb-6 flex items-center justify-between gap-3">

              <div>
                <div className="mb-1 text-xs font-bold tracking-widest text-slate-400 md:hidden">
                  TSUKIJI INVENTORY
                </div>

                <h1 className="text-xl font-bold sm:text-2xl">
                  存貨總覽
                </h1>

                <p className="mt-1 text-xs text-slate-500">
                  Inventory Overview
                </p>
              </div>

              <div className="shrink-0 rounded-full border bg-white px-3 py-2 text-xs">
                <span className="text-green-600">●</span> Admin
              </div>

            </header>

            {/* Summary */}

            <div className="mb-7 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">

              <div className="rounded-2xl border bg-white p-4">
                <p className="text-xs text-slate-500">
                  產品總數
                </p>

                <p className="mt-2 text-2xl font-bold">
                  {products.length}
                </p>
              </div>

              <div className="rounded-2xl border bg-white p-4">
                <p className="text-xs text-slate-500">
                  庫存不足
                </p>

                <p className="mt-2 text-2xl font-bold text-red-600">
                  {lowStock}
                </p>
              </div>

              <div className="col-span-2 rounded-2xl border bg-white p-4 sm:col-span-1">
                <p className="text-xs text-slate-500">
                  存貨位置
                </p>

                <p className="mt-2 text-2xl font-bold">
                  {locations.length}
                </p>
              </div>

            </div>

            {/* Product heading */}

            <div className="mb-4 flex items-center justify-between gap-2">

              <div>
                <h2 className="text-base font-bold">
                  產品管理
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Product Management
                </p>
              </div>

              <button
                onClick={openNewForm}
                className="rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white"
              >
                + 新增產品
              </button>

            </div>

            {/* Search */}

            <div className="mb-5 space-y-3">

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="搜尋產品名稱..."
                className={inputClass}
              />

              <div className="grid grid-cols-2 gap-3">

                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className={inputClass}
                >
                  <option>All Locations</option>

                  {locations.map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>

                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className={inputClass}
                >
                  <option>全部分類</option>

                  {categories.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>

              </div>

            </div>

            {/* Mobile Cards */}

            <div className="space-y-3 md:hidden">

              {filtered.map((p) => (

                <div
                  key={p.id}
                  className="rounded-2xl border bg-white p-4 shadow-sm"
                >

                  <div className="flex items-start justify-between gap-3">

                    <div className="min-w-0 flex-1">

                      <h3 className="break-words text-base font-bold">
                        {p.name}
                      </h3>

                      <p className="mt-1 text-xs text-slate-400">
                        {p.english}
                      </p>

                    </div>

                    <div className="shrink-0 text-right">

                      <div className="text-2xl font-bold tabular-nums">
                        {p.stock}
                        <span className="ml-1 text-sm font-normal text-slate-500">
                          {p.unit}
                        </span>
                      </div>

                      <div className="mt-1">
                        <ProductStatus product={p} />
                      </div>

                    </div>

                  </div>

                  {/* Quick Stock Controls */}

                  <div className="mt-4 grid grid-cols-2 gap-3">

                    <button
                      onClick={() => adjustStock(p.id, -1)}
                      disabled={p.stock === 0}
                      className="flex h-14 items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 text-lg font-bold text-red-600 active:bg-red-100 disabled:opacity-40"
                    >
                      <span className="text-2xl">－</span>
                      <span className="text-sm">出貨</span>
                    </button>

                    <button
                      onClick={() => adjustStock(p.id, 1)}
                      className="flex h-14 items-center justify-center gap-2 rounded-xl border border-green-200 bg-green-50 text-lg font-bold text-green-700 active:bg-green-100"
                    >
                      <span className="text-2xl">＋</span>
                      <span className="text-sm">入貨</span>
                    </button>

                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">

                    <span className="text-xs text-slate-400">
                      最低庫存：{p.minimum} {p.unit}
                    </span>

                    <div className="flex gap-2">

                      <button
                        onClick={() => openEditForm(p)}
                        className="rounded-lg border px-3 py-2 text-xs"
                      >
                        編輯
                      </button>

                      <button
                        onClick={() => deleteProduct(p.id)}
                        className="rounded-lg border border-red-200 px-3 py-2 text-xs text-red-600"
                      >
                        刪除
                      </button>

                    </div>

                  </div>

                </div>

              ))}

              {filtered.length === 0 && (
                <div className="rounded-2xl border bg-white p-8 text-center text-sm text-slate-400">
                  找不到產品
                </div>
              )}

            </div>

            {/* Desktop Table */}

            <div className="hidden overflow-hidden rounded-2xl border bg-white md:block">

              <div className="overflow-x-auto">

                <table className="w-full text-left text-sm">

                  <thead className="bg-slate-50 text-xs text-slate-500">
                    <tr>
                      <th className="px-5 py-4">產品 Product</th>
                      <th className="px-5 py-4">分類 Category</th>
                      <th className="px-5 py-4">位置 Location</th>
                      <th className="px-5 py-4">庫存 Stock</th>
                      <th className="px-5 py-4">狀態 Status</th>
                      <th className="px-5 py-4">庫存操作</th>
                      <th className="px-5 py-4">編輯</th>
                      <th className="px-5 py-4">刪除</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y">

                    {filtered.map((p) => (

                      <tr key={p.id} className="hover:bg-slate-50">

                        <td className="px-5 py-4">
                          <div className="font-semibold">
                            {p.name}
                          </div>

                          <div className="mt-1 text-xs text-slate-400">
                            {p.english}
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          {p.category}
                        </td>

                        <td className="px-5 py-4">
                          {p.location}
                        </td>

                        <td className="px-5 py-4 font-semibold">
                          {p.stock} {p.unit}
                        </td>

                        <td className="px-5 py-4">
                          <ProductStatus product={p} />
                        </td>

                        <td className="px-5 py-4">

                          <div className="flex gap-2">

                            <button
                              onClick={() => adjustStock(p.id, -1)}
                              disabled={p.stock === 0}
                              className="rounded-lg border border-red-200 px-3 py-2 text-red-600 disabled:opacity-40"
                            >
                              －
                            </button>

                            <button
                              onClick={() => adjustStock(p.id, 1)}
                              className="rounded-lg border border-green-200 px-3 py-2 text-green-700"
                            >
                              ＋
                            </button>

                          </div>

                        </td>

                        <td className="px-5 py-4">

  <button
    onClick={() => openEditForm(p)}
    className="rounded-lg border px-3 py-2 text-xs"
  >
    編輯
  </button>

</td>

<td className="px-5 py-4">

  <button
    onClick={() => deleteProduct(p.id)}
    className="rounded-lg border border-red-200 px-3 py-2 text-xs text-red-600"
  >
    刪除
  </button>

</td>

                      </tr>

                    ))}

                    {filtered.length === 0 && (
                      <tr>
                        <td colSpan={8} className="p-8 text-center text-slate-400">
                          找不到產品
                        </td>
                      </tr>
                    )}

                  </tbody>

                </table>

              </div>

            </div>

            {/* Messages */}

            {message && (
              <div className="mt-4 rounded-xl bg-blue-50 p-4 text-sm text-blue-700">
                {message}
              </div>
            )}

            <p className="mt-6 text-xs text-slate-400">
              Local Storage Mode — 資料暫存在目前瀏覽器。
            </p>

          </div>

        </section>

      </div>

      {/* Add / Edit Modal */}

      {showForm && (

        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowForm(false);
            }
          }}
        >

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-form-title"
            className="flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl bg-white shadow-xl sm:max-h-[calc(100dvh-2rem)] sm:max-w-xl sm:rounded-2xl"
          >

            <div className="flex shrink-0 items-center justify-between border-b px-5 py-4">

              <h2 id="product-form-title" className="text-lg font-bold">
                {editingId !== null ? "編輯產品" : "新增產品"}
              </h2>

              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg px-3 py-1 text-2xl text-slate-400"
              >
                ×
              </button>

            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5">

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium">
                    中文名稱 *
                  </label>

                  <input
                    value={form.name}
                    onChange={(e) =>
                      setForm({ ...form, name: e.target.value })
                    }
                    className={inputClass}
                    placeholder="例如：北海道馬糞海膽"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium">
                    English Name
                  </label>

                  <input
                    value={form.english}
                    onChange={(e) =>
                      setForm({ ...form, english: e.target.value })
                    }
                    className={inputClass}
                    placeholder="例如：Hokkaido Uni"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    產品分類
                  </label>

                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                    className={inputClass}
                  >
                    {categories.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    存放位置
                  </label>

                  <select
                    value={form.location}
                    onChange={(e) =>
                      setForm({ ...form, location: e.target.value })
                    }
                    className={inputClass}
                  >
                    {locations.map((l) => (
                      <option key={l}>{l}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    庫存單位
                  </label>

                  <select
                    value={form.unit}
                    onChange={(e) =>
                      setForm({ ...form, unit: e.target.value })
                    }
                    className={inputClass}
                  >
                    {units.map((u) => (
                      <option key={u}>{u}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    目前庫存
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.stock}
                    onChange={(e) =>
                      setForm({ ...form, stock: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    最低庫存量
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.minimum}
                    onChange={(e) =>
                      setForm({ ...form, minimum: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    目標庫存量
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.target}
                    onChange={(e) =>
                      setForm({ ...form, target: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>

              </div>

            </div>

            <div className="flex shrink-0 gap-3 border-t bg-white px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">

              <button
                onClick={() => setShowForm(false)}
                className="flex-1 rounded-xl border py-3 text-sm font-medium"
              >
                取消
              </button>

              <button
                onClick={saveProduct}
                className="flex-1 rounded-xl bg-slate-900 py-3 text-sm font-medium text-white"
              >
                儲存產品
              </button>

            </div>

          </div>

        </div>

      )}

    </main>
  );
}