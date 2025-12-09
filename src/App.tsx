import React, { useState } from "react";

type Category = "food" | "shopping" | "transport";

type Expense = {
  id: number;
  date: string; // YYYY-MM-DD
  category: Category;
  amount: number;
  note?: string;
};

type ViewMode = "day" | "month" | "year";

type EditState = {
  id: number;
  amount: string;
  category: Category;
  note: string;
  date: string;
} | null;

// 一開始的範例資料
const initialExpenses: Expense[] = [
  { id: 1, date: "2025-12-05", category: "food", amount: 120, note: "學校午餐" },
  { id: 2, date: "2025-12-05", category: "transport", amount: 30, note: "捷運" },
  { id: 3, date: "2025-12-05", category: "shopping", amount: 250, note: "7-11" },
  { id: 4, date: "2025-12-04", category: "food", amount: 180, note: "晚餐" },
  { id: 5, date: "2025-11-28", category: "transport", amount: 60, note: "公車" },
  { id: 6, date: "2025-10-10", category: "shopping", amount: 800, note: "蝦皮" },
];

function formatCurrency(amount: number) {
  return `NT$${amount.toLocaleString("zh-TW")}元`;
}

function getDateParts(dateStr: string) {
  const [year, month, day] = dateStr.split("-").map(Number);
  return { year, month, day };
}

function isSameDay(dateStr: string, target: Date) {
  const { year, month, day } = getDateParts(dateStr);
  return (
    year === target.getFullYear() &&
    month === target.getMonth() + 1 &&
    day === target.getDate()
  );
}

function isSameMonth(dateStr: string, target: Date) {
  const { year, month } = getDateParts(dateStr);
  return year === target.getFullYear() && month === target.getMonth() + 1;
}

function isSameYear(dateStr: string, target: Date) {
  const { year } = getDateParts(dateStr);
  return year === target.getFullYear();
}

function getTodayString() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function App() {
  const [viewMode, setViewMode] = useState<ViewMode>("day");
  const [currentDate] = useState<Date>(new Date());

  // 所有支出資料
  const [expenses, setExpenses] = useState<Expense[]>(initialExpenses);

  // 新增用表單 state
  const [amountInput, setAmountInput] = useState<string>("");
  const [categoryInput, setCategoryInput] = useState<Category>("food");
  const [noteInput, setNoteInput] = useState<string>("");
  const [dateInput, setDateInput] = useState<string>(getTodayString());

  // 編輯用 state（如果是 null 代表目前沒在編輯）
  const [editState, setEditState] = useState<EditState>(null);

  // 根據日／月／年篩選
  const filteredExpenses = expenses.filter((e) => {
    if (viewMode === "day") return isSameDay(e.date, currentDate);
    if (viewMode === "month") return isSameMonth(e.date, currentDate);
    return isSameYear(e.date, currentDate);
  });

  const total = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);

  const categoryTotals: Record<Category, number> = {
    food: 0,
    shopping: 0,
    transport: 0,
  };
  for (const e of filteredExpenses) {
    categoryTotals[e.category] += e.amount;
  }

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth() + 1;
  const day = currentDate.getDate();

  const viewLabel =
    viewMode === "day"
      ? `${year}年 ${month}月 ${day}日`
      : viewMode === "month"
      ? `${year}年 ${month}月`
      : `${year}年`;

  // 新增一筆記帳
  function handleAddExpense(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const amount = Number(amountInput);
    if (!amount || amount <= 0) {
      alert("請輸入正確的金額");
      return;
    }

    const newExpense: Expense = {
      id: Date.now(),
      date: dateInput,
      category: categoryInput,
      amount,
      note: noteInput.trim() || undefined,
    };

    setExpenses((prev) => [newExpense, ...prev]);

    // 清空部份欄位，日期與類別保留，方便連續記帳
    setAmountInput("");
    setNoteInput("");
  }

  // 刪除一筆記帳
  function handleDeleteExpense(id: number) {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    if (editState?.id === id) {
      setEditState(null);
    }
  }

  // 開始編輯
  function startEdit(exp: Expense) {
    setEditState({
      id: exp.id,
      amount: String(exp.amount),
      category: exp.category,
      note: exp.note ?? "",
      date: exp.date,
    });
  }

  // 編輯表單送出
  function handleEditSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editState) return;

    const amount = Number(editState.amount);
    if (!amount || amount <= 0) {
      alert("請輸入正確的金額");
      return;
    }

    setExpenses((prev) =>
      prev.map((exp) =>
        exp.id === editState.id
          ? {
              ...exp,
              amount,
              category: editState.category,
              note: editState.note.trim() || undefined,
              date: editState.date,
            }
          : exp
      )
    );

    setEditState(null);
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#f5f5f5",
        padding: "16px",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', system-ui",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          maxWidth: "520px",
          margin: "0 auto",
          backgroundColor: "white",
          borderRadius: "16px",
          padding: "16px 16px 24px",
          boxShadow: "0 8px 24px rgba(0,0,0,0.06)",
        }}
      >
        {/* 標題列 */}
        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "16px",
          }}
        >
          <div>
            <div
              style={{
                fontSize: "18px",
                fontWeight: 600,
              }}
            >
              我的記帳 App
            </div>
            <div
              style={{
                fontSize: "13px",
                color: "#888",
                marginTop: "2px",
              }}
            >
              飲食・購物・交通・年/月/日總結
            </div>
          </div>
          <div
            style={{
              fontSize: "11px",
              color: "#999",
            }}
          >
            {viewLabel}
          </div>
        </header>

        {/* 日 / 月 / 年 切換按鈕 */}
        <div
          style={{
            display: "flex",
            gap: "8px",
            marginBottom: "12px",
          }}
        >
          {(["day", "month", "year"] as ViewMode[]).map((mode) => {
            const isActive = viewMode === mode;
            const label =
              mode === "day" ? "日" : mode === "month" ? "月" : "年";
            return (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                style={{
                  flex: 1,
                  padding: "6px 0",
                  borderRadius: "999px",
                  border: "none",
                  fontSize: "13px",
                  cursor: "pointer",
                  backgroundColor: isActive ? "#111827" : "#E5E7EB",
                  color: isActive ? "#fff" : "#374151",
                  transition: "background-color 0.15s ease",
                }}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* 總支出卡片 */}
        <section
          style={{
            background:
              "linear-gradient(135deg, #111827 0%, #1F2937 45%, #4B5563 100%)",
            color: "white",
            borderRadius: "14px",
            padding: "14px 16px",
            marginBottom: "16px",
          }}
        >
          <div
            style={{
              fontSize: "12px",
              opacity: 0.9,
              marginBottom: "4px",
            }}
          >
            {viewMode === "day"
              ? "今日支出"
              : viewMode === "month"
              ? "本月支出"
              : "今年支出"}
          </div>
          <div
            style={{
              fontSize: "26px",
              fontWeight: 700,
            }}
          >
            {formatCurrency(total)}
          </div>
          <div
            style={{
              marginTop: "10px",
              display: "flex",
              gap: "8px",
              fontSize: "11px",
              flexWrap: "wrap",
            }}
          >
            <span>🍽 飲食：{formatCurrency(categoryTotals.food)}</span>
            <span>🛒 購物：{formatCurrency(categoryTotals.shopping)}</span>
            <span>🚆 交通：{formatCurrency(categoryTotals.transport)}</span>
          </div>
        </section>

        {/* 支出明細列表 */}
        <section
          style={{
            marginBottom: "16px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "8px",
            }}
          >
            <div
              style={{
                fontSize: "14px",
                fontWeight: 600,
              }}
            >
              支出明細
            </div>
            <div
              style={{
                fontSize: "11px",
                color: "#9CA3AF",
              }}
            >
              共 {filteredExpenses.length} 筆
            </div>
          </div>

          {filteredExpenses.length === 0 ? (
            <div
              style={{
                fontSize: "13px",
                color: "#9CA3AF",
                padding: "16px 4px",
              }}
            >
              這個區間還沒有記帳紀錄。
            </div>
          ) : (
            <ul
              style={{
                listStyle: "none",
                padding: 0,
                margin: 0,
                display: "flex",
                flexDirection: "column",
                gap: "8px",
              }}
            >
              {filteredExpenses.map((e) => {
                const { month: m, day: d } = getDateParts(e.date);
                const categoryLabel =
                  e.category === "food"
                    ? "飲食"
                    : e.category === "shopping"
                    ? "購物"
                    : "交通";
                const categoryEmoji =
                  e.category === "food"
                    ? "🍽"
                    : e.category === "shopping"
                    ? "🛒"
                    : "🚆";

                return (
                  <li
                    key={e.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      backgroundColor: "#F9FAFB",
                      borderRadius: "10px",
                      padding: "8px 10px",
                      gap: "8px",
                    }}
                  >
                    <div
                      style={{
                        width: "32px",
                        height: "32px",
                        borderRadius: "999px",
                        backgroundColor: "#E5E7EB",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "16px",
                        marginRight: "4px",
                      }}
                    >
                      {categoryEmoji}
                    </div>
                    <div
                      style={{
                        flex: 1,
                      }}
                    >
                      <div
                        style={{
                          fontSize: "13px",
                          fontWeight: 500,
                        }}
                      >
                        {categoryLabel}
                      </div>
                      <div
                        style={{
                          fontSize: "11px",
                          color: "#9CA3AF",
                          marginTop: "2px",
                        }}
                      >
                        {e.note || "（無備註）"} · {m}/{d}
                      </div>
                    </div>
                    <div
                      style={{
                        fontSize: "13px",
                        fontWeight: 600,
                        marginRight: "8px",
                      }}
                    >
                      {formatCurrency(e.amount)}
                    </div>
                    <button
                      onClick={() => startEdit(e)}
                      style={{
                        fontSize: "11px",
                        padding: "4px 6px",
                        borderRadius: "8px",
                        border: "none",
                        backgroundColor: "#E5E7EB",
                        cursor: "pointer",
                        marginRight: "4px",
                      }}
                    >
                      編輯
                    </button>
                    <button
                      onClick={() => handleDeleteExpense(e.id)}
                      style={{
                        fontSize: "11px",
                        padding: "4px 6px",
                        borderRadius: "8px",
                        border: "none",
                        backgroundColor: "#F87171",
                        color: "white",
                        cursor: "pointer",
                      }}
                    >
                      刪除
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* 新增一筆記帳表單 */}
        <section
          style={{
            borderTop: "1px solid #E5E7EB",
            paddingTop: "12px",
            marginTop: "4px",
          }}
        >
          <div
            style={{
              fontSize: "14px",
              fontWeight: 600,
              marginBottom: "8px",
            }}
          >
            新增支出
          </div>
          <form
            onSubmit={handleAddExpense}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "8px",
              fontSize: "13px",
            }}
          >
            <div
              style={{
                display: "flex",
                gap: "8px",
              }}
            >
              <div style={{ flex: 1 }}>
                <div>金額</div>
                <input
                  type="number"
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  placeholder="例如 120"
                  style={{
                    width: "100%",
                    padding: "6px 8px",
                    borderRadius: "8px",
                    border: "1px solid #D1D5DB",
                    fontSize: "13px",
                  }}
                />
              </div>
              <div style={{ width: "120px" }}>
                <div>類別</div>
                <select
                  value={categoryInput}
                  onChange={(e) =>
                    setCategoryInput(e.target.value as Category)
                  }
                  style={{
                    width: "100%",
                    padding: "6px 8px",
                    borderRadius: "8px",
                    border: "1px solid #D1D5DB",
                    fontSize: "13px",
                    backgroundColor: "white",
                  }}
                >
                  <option value="food">飲食</option>
                  <option value="shopping">購物</option>
                  <option value="transport">交通</option>
                </select>
              </div>
            </div>

            <div>
              <div>日期</div>
              <input
                type="date"
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                style={{
                  width: "100%",
                  padding: "6px 8px",
                  borderRadius: "8px",
                  border: "1px solid #D1D5DB",
                  fontSize: "13px",
                }}
              />
            </div>

            <div>
              <div>備註（可選）</div>
              <input
                type="text"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="例如：7-11、飲料、蝦皮"
                style={{
                  width: "100%",
                  padding: "6px 8px",
                  borderRadius: "8px",
                  border: "1px solid #D1D5DB",
                  fontSize: "13px",
                }}
              />
            </div>

            <button
              type="submit"
              style={{
                marginTop: "4px",
                width: "100%",
                padding: "8px 0",
                borderRadius: "999px",
                border: "none",
                backgroundColor: "#111827",
                color: "white",
                fontSize: "14px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              新增支出
            </button>
          </form>
        </section>

        {/* 編輯區塊（只有在選到某一筆要編輯時才會出現） */}
        {editState && (
          <section
            style={{
              borderTop: "1px solid #E5E7EB",
              paddingTop: "12px",
              marginTop: "16px",
            }}
          >
            <div
              style={{
                fontSize: "14px",
                fontWeight: 600,
                marginBottom: "8px",
              }}
            >
              編輯支出
            </div>
            <form
              onSubmit={handleEditSubmit}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "8px",
                fontSize: "13px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  gap: "8px",
                }}
              >
                <div style={{ flex: 1 }}>
                  <div>金額</div>
                  <input
                    type="number"
                    value={editState.amount}
                    onChange={(e) =>
                      setEditState((prev) =>
                        prev
                          ? { ...prev, amount: e.target.value }
                          : prev
                      )
                    }
                    style={{
                      width: "100%",
                      padding: "6px 8px",
                      borderRadius: "8px",
                      border: "1px solid #D1D5DB",
                      fontSize: "13px",
                    }}
                  />
                </div>
                <div style={{ width: "120px" }}>
                  <div>類別</div>
                  <select
                    value={editState.category}
                    onChange={(e) =>
                      setEditState((prev) =>
                        prev
                          ? { ...prev, category: e.target.value as Category }
                          : prev
                      )
                    }
                    style={{
                      width: "100%",
                      padding: "6px 8px",
                      borderRadius: "8px",
                      border: "1px solid #D1D5DB",
                      fontSize: "13px",
                      backgroundColor: "white",
                    }}
                  >
                    <option value="food">飲食</option>
                    <option value="shopping">購物</option>
                    <option value="transport">交通</option>
                  </select>
                </div>
              </div>

              <div>
                <div>日期</div>
                <input
                  type="date"
                  value={editState.date}
                  onChange={(e) =>
                    setEditState((prev) =>
                      prev ? { ...prev, date: e.target.value } : prev
                    )
                  }
                  style={{
                    width: "100%",
                    padding: "6px 8px",
                    borderRadius: "8px",
                    border: "1px solid #D1D5DB",
                    fontSize: "13px",
                  }}
                />
              </div>

              <div>
                <div>備註（可選）</div>
                <input
                  type="text"
                  value={editState.note}
                  onChange={(e) =>
                    setEditState((prev) =>
                      prev ? { ...prev, note: e.target.value } : prev
                    )
                  }
                  style={{
                    width: "100%",
                    padding: "6px 8px",
                    borderRadius: "8px",
                    border: "1px solid #D1D5DB",
                    fontSize: "13px",
                  }}
                />
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "8px",
                  marginTop: "4px",
                }}
              >
                <button
                  type="submit"
                  style={{
                    flex: 1,
                    padding: "8px 0",
                    borderRadius: "999px",
                    border: "none",
                    backgroundColor: "#111827",
                    color: "white",
                    fontSize: "13px",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  儲存變更
                </button>
                <button
                  type="button"
                  onClick={() => setEditState(null)}
                  style={{
                    flex: 1,
                    padding: "8px 0",
                    borderRadius: "999px",
                    border: "none",
                    backgroundColor: "#E5E7EB",
                    color: "#374151",
                    fontSize: "13px",
                    cursor: "pointer",
                  }}
                >
                  取消
                </button>
              </div>
            </form>
          </section>
        )}
      </div>
    </div>
  );
}

export default App;
