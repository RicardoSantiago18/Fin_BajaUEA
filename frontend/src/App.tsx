import Movimentacoes from "./pages/Movimentacoes";
import { useEffect, useMemo, useState } from "react";
import { API_URL, createDashboardData, type Movimentacao } from "./data/dashboardData";
import "./App.css";

const currency = (value: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);


function App() {
  const [records, setRecords] = useState<Movimentacao[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { summary, monthlyFlow, expensesByArea, recentTransactions } = useMemo(() => createDashboardData(records), [records]);
  const maxFlow = Math.max(1, ...monthlyFlow.flatMap((item) => [item.income, item.expenses]));

  useEffect(() => {
    if (window.location.pathname === "/movimentacoes") return;
    const controller = new AbortController();
    async function refresh() {
      setLoading(true);
      try {
        const response = await fetch(`${API_URL}/api/movimentacoes`, { signal: controller.signal });
        if (!response.ok) throw new Error("Não foi possível consultar os lançamentos.");
        setRecords((await response.json()) as Movimentacao[]);
        setError("");
      } catch (err) {
        if (!controller.signal.aborted) setError(err instanceof Error ? err.message : "Erro ao consultar a API.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void refresh();
    return () => controller.abort();
  }, []);

  if (window.location.pathname === "/movimentacoes") return <Movimentacoes />;
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="/" aria-label="Fin Baja UEA, início">
          <span className="brand-mark">B</span>
          <span><strong>BAJA UEA</strong><small>GESTÃO FINANCEIRA</small></span>
        </a>
        <div className="sidebar-label">MENU PRINCIPAL</div>
        <nav aria-label="Navegação principal">
          <a className="nav-item active" href="/" aria-current="page"><span aria-hidden="true">▦</span> Visão geral</a>
          <a className="nav-item" href="/movimentacoes"><span aria-hidden="true">↔</span> Movimentações</a>
          <span className="nav-item unavailable" title="Disponível em breve"><span aria-hidden="true">▤</span> Relatórios <small>Em breve</small></span>
        </nav>
        <div className="sidebar-bottom"><span className="online-dot" /> Armazenamento local</div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <span className="breadcrumb">Financeiro <span>/</span> Visão geral</span>
          <span className="mock-pill">● Dados do SQLite</span>
        </header>

        <section className="page-heading">
          <div>
            <p className="eyebrow">PAINEL DE CONTROLE</p>
            <h1>Visão geral financeira</h1>
            <p>Acompanhe os principais indicadores do ciclo da equipe.</p>
          </div>
          <span className="cycle-label">Últimos 6 meses <span aria-hidden="true">▾</span></span>
        </section>

        {error && <p className="dashboard-alert" role="alert">{error} Inicie o backend FastAPI e recarregue a página.</p>}
        {loading && <p className="dashboard-alert" role="status">Carregando movimentações...</p>}
        <section className="metrics" aria-label="Indicadores financeiros">
          <article className="metric-card">
            <div className="metric-header"><span>Receitas totais</span><span className="metric-symbol income-symbol">↗</span></div>
            <strong>{currency(summary.income)}</strong>
            <small>Entradas registradas no ciclo</small>
          </article>
          <article className="metric-card">
            <div className="metric-header"><span>Despesas totais</span><span className="metric-symbol expense-symbol">↘</span></div>
            <strong>{currency(summary.expenses)}</strong>
            <small>Saídas registradas no ciclo</small>
          </article>
          <article className="metric-card featured">
            <div className="metric-header"><span>Saldo disponível</span><span className="metric-symbol balance-symbol">◈</span></div>
            <strong>{currency(summary.balance)}</strong>
            <small>Receitas menos despesas</small>
          </article>
        </section>

        <section className="charts-grid">
          <article className="panel flow-panel">
            <div className="panel-heading">
              <div><h2>Fluxo financeiro</h2><p>Comparativo mensal de receitas e despesas</p></div>
              <div className="legend"><span><i className="dot yellow" /> Receitas</span><span><i className="dot dark" /> Despesas</span></div>
            </div>
            <div className="bar-chart" role="img" aria-label="Gráfico de barras comparando receitas e despesas nos últimos seis meses">
              {monthlyFlow.map((item) => (
                <div className="month" key={item.month}>
                  <div className="bar-pair">
                    <div className="bar income-bar" style={{ height: `${(item.income / maxFlow) * 100}%` }} title={`Receitas em ${item.month}: ${currency(item.income)}`} />
                    <div className="bar expense-bar" style={{ height: `${(item.expenses / maxFlow) * 100}%` }} title={`Despesas em ${item.month}: ${currency(item.expenses)}`} />
                  </div>
                  <span>{item.month}</span>
                </div>
              ))}
            </div>
          </article>
          <article className="panel areas-panel">
            <div className="panel-heading"><div><h2>Despesas por área</h2><p>Distribuição dos gastos do ciclo</p></div></div>
            <div className="area-list">
              {expensesByArea.length === 0 && <p className="empty-dashboard">Nenhuma despesa registrada.</p>}
              {expensesByArea.map((area) => (
                <div className="area-row" key={area.name}>
                  <div className="area-info"><span>{area.name}</span><strong>{currency(area.amount)}</strong></div>
                  <div className="progress-track"><div style={{ width: `${(area.amount / summary.expenses) * 100}%`, backgroundColor: area.color }} /></div>
                </div>
              ))}
            </div>
          </article>
        </section>

        <section className="bottom-grid">
          <article className="panel table-panel">
            <div className="panel-heading"><div><h2>Últimas movimentações</h2><p>Registros mais recentes do período</p></div><span className="muted-tag">SQLite</span></div>
            <div className="table-scroll"><table>
              <thead><tr><th>Descrição</th><th>Área</th><th>Data</th><th>Valor</th></tr></thead>
              <tbody>{recentTransactions.map((entry) => (
                <tr key={entry.id}><td>{entry.name}</td><td>{entry.area}</td><td>{entry.date}</td><td className={entry.amount > 0 ? "positive" : "negative"}>{entry.amount > 0 ? "+" : "−"} {currency(Math.abs(entry.amount))}</td></tr>
              ))}</tbody>
            </table>{recentTransactions.length === 0 && <p className="empty-dashboard">Nenhuma movimentação cadastrada ainda.</p>}</div>
          </article>
          <article className="panel budget-panel">
            <div className="panel-heading"><div><h2>Orçamento do ciclo</h2><p>Configuração futura</p></div></div>
            <p className="empty-dashboard">Ainda não definimos um orçamento por ciclo. Quando essa funcionalidade for implementada, os valores aparecerão aqui.</p>
          </article>
        </section>
        <footer>Fin Baja UEA · Indicadores calculados com movimentações do SQLite local</footer>
      </main>
    </div>
  );
}

export default App;
