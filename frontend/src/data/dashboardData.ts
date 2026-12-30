export type Movimentacao = {
  id: number;
  area: string;
  categoria: string;
  data: string;
  valor_centavos: number;
  tipo: "Receita" | "Despesa";
  descricao: string;
  responsavel: string;
  tipo_pagamento: string;
};

export const API_URL = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";

const areaColors = ["#efb41d", "#3b4149", "#7b8592", "#b8c0ca", "#e2e5ea", "#8c7134", "#4f6474", "#d49555"];

export function createDashboardData(registros: Movimentacao[]) {
  // Todos os valores são convertidos de centavos apenas na apresentação.
  const incomeCents = registros.filter((r) => r.tipo === "Receita").reduce((total, r) => total + r.valor_centavos, 0);
  const expenseCents = registros.filter((r) => r.tipo === "Despesa").reduce((total, r) => total + r.valor_centavos, 0);
  const summary = { income: incomeCents / 100, expenses: expenseCents / 100, balance: (incomeCents - expenseCents) / 100 };

  const totalsByArea = new Map<string, number>();
  for (const r of registros) {
    if (r.tipo === "Despesa") totalsByArea.set(r.area, (totalsByArea.get(r.area) ?? 0) + r.valor_centavos);
  }
  const expensesByArea = [...totalsByArea.entries()].map(([name, cents], index) => ({
    name, amount: cents / 100, color: areaColors[index % areaColors.length],
  })).sort((a, b) => b.amount - a.amount);

  const today = new Date();
  const monthlyFlow = Array.from({ length: 6 }, (_, i) => {
    const date = new Date(today.getFullYear(), today.getMonth() - 5 + i, 1);
    const key = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0")].join("-");
    return {
      key,
      month: new Intl.DateTimeFormat("pt-BR", { month: "short" }).format(date).replace(".", ""),
      income: 0,
      expenses: 0,
    };
  });
  for (const registro of registros) {
    const period = monthlyFlow.find((m) => m.key === registro.data.slice(0, 7));
    if (period) {
      if (registro.tipo === "Receita") period.income += registro.valor_centavos / 100;
      else period.expenses += registro.valor_centavos / 100;
    }
  }

  const recentTransactions = [...registros]
    .sort((a, b) => b.data.localeCompare(a.data) || b.id - a.id)
    .slice(0, 5)
    .map((r) => ({
      id: r.id,
      name: r.descricao,
      area: r.area,
      date: r.data.split("-").reverse().join("/"),
      amount: (r.tipo === "Receita" ? 1 : -1) * r.valor_centavos / 100,
    }));

  return { summary, monthlyFlow, expensesByArea, recentTransactions };
}
