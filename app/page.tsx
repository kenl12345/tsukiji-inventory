"use client";

import { useEffect, useState } from "react";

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
  "魚類",
  "海鮮",
  "肉類",
  "蔬菜",
  "水果",
  "乾貨",
  "調味料",
  "飲品",
  "其他",
];

const units = [
  "kg",
  "g",
  "盒",
  "隻",
  "條",
  "包",
  "袋",
  "瓶",
  "罐",
  "桶",
  "個",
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

export default function Home() {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [ready, setReady] = useState(false);

  const [location, setLocation] = useState("All Locations");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("全部分類");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);

  const [message, setMessage] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("tsukiji_products");

    if (saved) {
      try {
        setProducts(JSON.parse(saved));
      } catch {
        setProducts(initialProducts);
      }
    }

    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) {
      localStorage.setItem("tsukiji_products", JSON.stringify(products));
    }
  }, [products, ready]);

  const filtered = products.filter((p) => {
    const matchLocation =
      location === "All Locations" || p.location === location;

    const matchCategory =
      category === "全部分類" || p.category === category;

    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.english.toLowerCase().includes(search.toLowerCase());

    return matchLocation && matchCategory && matchSearch;
  });

  const lowStock = products.filter(
    (p) => p.stock <= p.minimum
  ).length;

  function openNewForm() {
    setEditingId(null);
    setForm(emptyForm);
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

    setShowForm(true);
  }

  function saveProduct() {
    if (!form.name.trim()) {
      setMessage("請輸入產品中文名稱");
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
      setMessage("庫存數量必須是有效的非負數字");
      return;
    }

    if (target < minimum) {
      setMessage("目標庫存不能低於最低庫存");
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
      setMessage("產品資料已更新");
    } else {
      setProducts((current) => [...current, product]);
      setMessage("新產品已新增");
    }

    setShowForm(false);
    setTimeout(() => setMessage(""), 2500);
  }

  function deleteProduct(id: number) {
    const confirmed = window.confirm("確定要刪除此產品嗎？");

    if (!confirmed) return;

    setProducts((current) => current.filter((p) => p.id !== id));
    setMessage("產品已刪除");
    setTimeout(() => setMessage(""), 2500);
  }

  return (
    <main className="min-h-screen bg-slate-100 text-slate-800">
      <div className="flex min-h-screen">

        <aside className="hidden w-64 shrink-0 bg-slate-950 p-6 text-white md:block">
          <div className="mb-10">
            <div className="text-xl font-bold tracking-wider">TSUKIJI</div>
            <div className="mt-1 text-xs tracking-widest text-slate-400">
              INVENTORY MANAGEMENT
            </div>
          </div>

          <div className="mb-3 text-xs text-slate-500">MAIN MENU</div>

          <div className="rounded-lg bg-slate-800 px-4 py-3 text-sm">
            ▦　存貨總覽 Inventory
          </div>

          <div className="mt-2 rounded-lg px-4 py-3 text-sm text-slate-400">
            ⇄　庫存紀錄 Stock Movement
          </div>

          <div className="mt-2 rounded-lg bg-slate-800 px-4 py-3 text-sm">
            ▤　產品管理 Products
          </div>

          <div className="mt-2 rounded-lg px-4 py-3 text-sm text-slate-400">
            ♧　供應商 Suppliers
          </div>

          <div className="mt-2 rounded-lg px-4 py-3 text-sm text-slate-400">
            ⚙　系統設定 Settings
          </div>

          <div className="mt-16 border-t border-slate-800 pt-5 text-xs text-slate-500">
            TSUKIJI RESTAURANT
            <br />
            Inventory System v1.0
          </div>
        </aside>

        <section className="min-w-0 flex-1 p-5 md:p-9">

          <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold">存貨總覽</h1>
              <p className="mt-1 text-sm text-slate-500">
                Inventory Overview / 庫存管理
              </p>
            </div>

            <div className="rounded-lg border bg-white px-4 py-2 text-sm">
              Admin ● Online
            </div>
          </header>

          <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border bg-white p-5">
              <p className="text-sm text-slate-500">產品總數 Products</p>
              <p className="mt-2 text-3xl font-bold">{products.length}</p>
            </div>

            <div className="rounded-xl border bg-white p-5">
              <p className="text-sm text-slate-500">庫存不足 Low Stock</p>
              <p className="mt-2 text-3xl font-bold text-red-600">{lowStock}</p>
            </div>

            <div className="rounded-xl border bg-white p-5">
              <p className="text-sm text-slate-500">存貨位置 Locations</p>
              <p className="mt-2 text-3xl font-bold">6</p>
            </div>
          </div>

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">
              產品管理 Product Management
            </h2>

            <button
              onClick={openNewForm}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white"
            >
              + 新增產品
            </button>
          </div>

          <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-3">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜尋產品名稱..."
              className="rounded-lg border bg-white px-4 py-3 text-sm"
            />

            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="rounded-lg border bg-white px-4 py-3 text-sm"
            >
              <option>All Locations</option>
              {locations.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-lg border bg-white px-4 py-3 text-sm"
            >
              <option>全部分類</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="overflow-hidden rounded-xl border bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500">
                  <tr>
                    <th className="px-5 py-4">產品 Product</th>
                    <th className="px-5 py-4">分類 Category</th>
                    <th className="px-5 py-4">位置 Location</th>
                    <th className="px-5 py-4">庫存 Stock</th>
                    <th className="px-5 py-4">狀態 Status</th>
                    <th className="px-5 py-4">操作 Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {filtered.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="px-5 py-4">
                        <div className="font-semibold">{p.name}</div>
                        <div className="mt-1 text-xs text-slate-400">
                          {p.english}
                        </div>
                      </td>

                      <td className="px-5 py-4">{p.category}</td>
                      <td className="px-5 py-4">{p.location}</td>
                      <td className="px-5 py-4 font-semibold">
                        {p.stock} {p.unit}
                      </td>

                      <td className="px-5 py-4">
                        {p.stock <= p.minimum ? (
                          <span className="rounded-full bg-red-100 px-3 py-1 text-xs text-red-700">
                            庫存不足
                          </span>
                        ) : (
                          <span className="rounded-full bg-green-100 px-3 py-1 text-xs text-green-700">
                            正常
                          </span>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <button
                          onClick={() => openEditForm(p)}
                          className="mr-2 rounded-lg border px-3 py-2 text-xs"
                        >
                          編輯
                        </button>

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
                      <td colSpan={6} className="p-8 text-center text-slate-400">
                        找不到產品
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {message && (
            <div className="mt-4 rounded-lg bg-blue-50 p-4 text-sm text-blue-700">
              {message}
            </div>
          )}

          <p className="mt-6 text-xs text-slate-400">
            Local Storage Mode — 資料暫存在目前瀏覽器。
          </p>
        </section>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <div className="my-8 w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold">
                {editingId !== null ? "編輯產品" : "新增產品"}
              </h2>

              <button
                onClick={() => setShowForm(false)}
                className="text-xl text-slate-400"
              >
                ×
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm">中文名稱 *</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-lg border p-3"
                  placeholder="例如：北海道馬糞海膽"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm">English Name</label>
                <input
                  value={form.english}
                  onChange={(e) => setForm({ ...form, english: e.target.value })}
                  className="w-full rounded-lg border p-3"
                  placeholder="例如：Hokkaido Uni"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm">產品分類</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full rounded-lg border p-3"
                >
                  {categories.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm">存放位置</label>
                <select
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="w-full rounded-lg border p-3"
                >
                  {locations.map((l) => <option key={l}>{l}</option>)}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm">庫存單位</label>
                <select
                  value={form.unit}
                  onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  className="w-full rounded-lg border p-3"
                >
                  {units.map((u) => <option key={u}>{u}</option>)}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm">目前庫存</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  className="w-full rounded-lg border p-3"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm">最低庫存量</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.minimum}
                  onChange={(e) => setForm({ ...form, minimum: e.target.value })}
                  className="w-full rounded-lg border p-3"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm">目標庫存量</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.target}
                  onChange={(e) => setForm({ ...form, target: e.target.value })}
                  className="w-full rounded-lg border p-3"
                />
              </div>
            </div>

            <div className="mt-7 flex gap-3">
              <button
                onClick={() => setShowForm(false)}
                className="flex-1 rounded-lg border py-3"
              >
                取消
              </button>

              <button
                onClick={saveProduct}
                className="flex-1 rounded-lg bg-slate-900 py-3 text-white"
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