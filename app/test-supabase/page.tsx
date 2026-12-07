"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function TestSupabase() {
  const [result, setResult] = useState("尚未測試");

  async function testConnection() {
    const { data, error } = await supabase
      .from("inventory_items")
      .select("*")
      .limit(5);

    if (error) {
      setResult("連線失敗：" + error.message);
    } else {
      setResult("連線成功！讀取到 " + data.length + " 筆資料。");
    }
  }

  return (
    <main style={{ padding: 30 }}>
      <h1>Supabase 連線測試</h1>
      <button onClick={testConnection}>
        測試雲端連線
      </button>
      <p>{result}</p>
    </main>
  );
}