import { useEffect, useState, type FormEvent } from "react";
import "./Movimentacoes.css";

const areas = ["Powertrain", "Eletrônica", "Freios", "Suspensão e Direção", "Estruturas", "Financeiro", "Gestão", "Marketing"];
const categorias = ["Peça/Componente", "Material Bruto", "Ferramenta", "Equipamento de Proteção (EPI)", "Consumível", "Serviço Terceirizado", "Inscrição/Taxa", "Viagem/Logística", "Uniforme/Material Gráfico", "Patrocínio", "Outro"];
const pagamentos = ["Crédito", "Pix", "Dinheiro"];

type Registro = {
  id: number; area: string; categoria: string; data: string;
  valor_centavos: number; tipo: "Receita" | "Despesa";
  descricao: string; responsavel: string; tipo_pagamento: string;
};
type DadosFormulario = Omit<Registro, "id" | "valor_centavos"> & { valor: string };

const inicial: DadosFormulario = {
  area: "", categoria: "", data: new Date().toLocaleDateString("en-CA"),
  valor: "", tipo: "Despesa", descricao: "", responsavel: "", tipo_pagamento: "",
};
const moeda = (centavos: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(centavos / 100);
const API = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";

export default function Movimentacoes() {
  const [form, setForm] = useState<DadosFormulario>(inicial);
  const [registros, setRegistros] = useState<Registro[]>([]);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [carregando, setCarregando] = useState(true);

  async function carregar() {
    setCarregando(true);
    try {
      const resposta = await fetch(`${API}/api/movimentacoes`);
      if (!resposta.ok) throw new Error("Não foi possível consultar as movimentações.");
      setRegistros((await resposta.json()) as Registro[]);
      setErro("");
    } catch {
      setErro("Não foi possível conectar ao FastAPI. Verifique se o backend está ligado.");
    } finally {
      setCarregando(false);
    }
  }
  useEffect(() => { void carregar(); }, []);

  const atualizar = (campo: keyof DadosFormulario, valor: string) =>
    setForm((atual) => ({ ...atual, [campo]: valor }));

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErro(""); setAviso("");
    const valor = Number(form.valor);
    const centavos = Math.round(valor * 100);
    if (!Number.isFinite(valor) || centavos <= 0 || !/^\d+(\.\d{1,2})?$/.test(form.valor)) {
      setErro("Informe um valor positivo com até duas casas decimais.");
      return;
    }
    setSalvando(true);
    try {
      const resposta = await fetch(`${API}/api/movimentacoes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          area: form.area, categoria: form.categoria, data: form.data,
          valor_centavos: centavos, tipo: form.tipo, descricao: form.descricao.trim(),
          responsavel: form.responsavel.trim(), tipo_pagamento: form.tipo_pagamento,
        }),
      });
      if (!resposta.ok) throw new Error("Não foi possível cadastrar. Confira os campos.");
      setForm({ ...inicial, data: form.data });
      setAviso("Movimentação cadastrada com sucesso.");
      await carregar();
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Erro ao salvar movimentação.");
    } finally {
      setSalvando(false);
    }
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <a className="brand" href="/" aria-label="Fin Baja UEA, início"><span className="brand-mark">B</span><span><strong>BAJA UEA</strong><small>GESTÃO FINANCEIRA</small></span></a>
      <div className="sidebar-label">MENU PRINCIPAL</div>
      <nav aria-label="Navegação principal">
        <a className="nav-item" href="/"><span aria-hidden="true">▦</span> Visão geral</a>
        <a className="nav-item active" href="/movimentacoes" aria-current="page"><span aria-hidden="true">↔</span> Movimentações</a>
        <span className="nav-item unavailable" title="Disponível em breve"><span aria-hidden="true">▤</span> Relatórios <small>Em breve</small></span>
      </nav>
      <div className="sidebar-bottom"><span className="online-dot" /> Armazenamento local</div>
    </aside>
    <main className="main-content">
      <header className="topbar"><span className="breadcrumb">Financeiro <span>/</span> Movimentações</span><span className="mock-pill">● Ambiente local</span></header>
      <section className="page-heading"><div><p className="eyebrow">CONTROLE FINANCEIRO</p><h1>Movimentações</h1><p>Registre e consulte receitas e despesas da equipe.</p></div></section>
      <div className="movement-layout">
        <section className="panel"><div className="panel-heading"><div><h2>Nova movimentação</h2><p>Preencha todos os campos para registrar</p></div></div>
          <form className="movement-form" onSubmit={salvar}>
            <label>Área<select required value={form.area} onChange={(e) => atualizar("area", e.target.value)}><option value="">Selecione uma área</option>{areas.map((a) => <option key={a}>{a}</option>)}</select></label>
            <label>Categoria<select required value={form.categoria} onChange={(e) => atualizar("categoria", e.target.value)}><option value="">Selecione uma categoria</option>{categorias.map((c) => <option key={c}>{c}</option>)}</select></label>
            <div className="form-grid">
              <label>Data<input required type="date" value={form.data} onChange={(e) => atualizar("data", e.target.value)}/></label>
              <label>Valor (R$)<input required type="number" min="0.01" step="0.01" placeholder="0,00" value={form.valor} onChange={(e) => atualizar("valor", e.target.value)}/></label>
            </div>
            <div className="form-grid">
              <label>Tipo<select required value={form.tipo} onChange={(e) => atualizar("tipo", e.target.value)}><option>Despesa</option><option>Receita</option></select></label>
              <label>Pagamento<select required value={form.tipo_pagamento} onChange={(e) => atualizar("tipo_pagamento", e.target.value)}><option value="">Selecione</option>{pagamentos.map((p) => <option key={p}>{p}</option>)}</select></label>
            </div>
            <label>Responsável<input required maxLength={120} placeholder="Nome do responsável" value={form.responsavel} onChange={(e) => atualizar("responsavel", e.target.value)}/></label>
            <label>Descrição<textarea required maxLength={500} rows={3} placeholder="Detalhes da movimentação" value={form.descricao} onChange={(e) => atualizar("descricao", e.target.value)}/></label>
            {erro && <p className="form-error" role="alert">{erro}</p>}
            {aviso && <p className="form-success" role="status">{aviso}</p>}
            <button className="save-button" type="submit" disabled={salvando}>{salvando ? "Salvando..." : "Cadastrar movimentação"}</button>
          </form>
        </section>
        <section className="panel registry-panel">
          <div className="panel-heading"><div><h2>Movimentações registradas</h2><p>Dados armazenados no SQLite local</p></div><span className="muted-tag">{registros.length} registros</span></div>
          <div className="table-scroll"><table><thead><tr><th>Descrição</th><th>Área</th><th>Data</th><th>Tipo</th><th>Responsável</th><th>Pagamento</th><th>Valor</th></tr></thead>
          <tbody>{registros.map((r) => <tr key={r.id}><td><strong>{r.descricao}</strong><small className="category-detail">{r.categoria}</small></td><td>{r.area}</td><td>{r.data.split("-").reverse().join("/")}</td><td>{r.tipo}</td><td>{r.responsavel}</td><td>{r.tipo_pagamento}</td><td className={r.tipo === "Receita" ? "positive" : "negative"}>{r.tipo === "Receita" ? "+" : "−"} {moeda(r.valor_centavos)}</td></tr>)}</tbody></table>
          {!carregando && registros.length === 0 && <p className="empty-records">Nenhuma movimentação cadastrada ainda.</p>}
          {carregando && <p className="empty-records">Carregando movimentações...</p>}
          </div>
        </section>
      </div>
      <footer>Fin Baja UEA · Movimentações armazenadas localmente · Dashboard ainda demonstrativo</footer>
    </main>
  </div>;
}
