export type ExpenseArea = { name: string; amount: number; color: string };

export const summary = {
  income: 28500,
  expenses: 17340,
  balance: 11160,
  budget: 35000,
};

export const monthlyFlow = [
  { month: "Mai", income: 3200, expenses: 1800 },
  { month: "Jun", income: 4800, expenses: 2450 },
  { month: "Jul", income: 3900, expenses: 3200 },
  { month: "Ago", income: 6500, expenses: 4100 },
  { month: "Set", income: 5200, expenses: 3290 },
  { month: "Out", income: 4900, expenses: 2500 },
];

export const expensesByArea: ExpenseArea[] = [
  { name: "Mecânica", amount: 6800, color: "#efb41d" },
  { name: "Suspensão", amount: 4200, color: "#3b4149" },
  { name: "Eletrônica", amount: 3100, color: "#7b8592" },
  { name: "Gestão", amount: 2040, color: "#b8c0ca" },
  { name: "Outros", amount: 1200, color: "#e2e5ea" },
];

export const recentTransactions = [
  { id: 1, name: "Compra de componentes", area: "Eletrônica", date: "08/10/2026", type: "Despesa", amount: -850 },
  { id: 2, name: "Apoio de patrocinador", area: "Patrocínio", date: "06/10/2026", type: "Receita", amount: 2500 },
  { id: 3, name: "Materiais de fabricação", area: "Mecânica", date: "03/10/2026", type: "Despesa", amount: -1250 },
  { id: 4, name: "Inscrição de evento", area: "Gestão", date: "29/09/2026", type: "Despesa", amount: -450 },
];
