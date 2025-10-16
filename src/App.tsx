import React, { useState } from 'react';
import './App.css';

const App = () => {
  // Estados para gerenciar pessoas e transações
  const [pessoas, setPessoas] = useState([
    { id: 1, nome: 'João', cor: '#3B82F6' },
    { id: 2, nome: 'Maria', cor: '#EF4444' },
    { id: 3, nome: 'Pedro', cor: '#10B981' }
  ]);
  
  const [transacoes, setTransacoes] = useState([
    { 
      id: 1, 
      devedorId: 1, 
      credorId: 2, 
      valor: 50.00, 
      descricao: 'Almoço', 
      data: '2023-10-15', 
      local: 'Restaurante', 
      quitada: false 
    },
    { 
      id: 2, 
      devedorId: 3, 
      credorId: 1, 
      valor: 30.00, 
      descricao: 'Cinema', 
      data: '2023-10-16', 
      local: 'Shopping', 
      quitada: false 
    }
  ]);
  
  const [abaAtiva, setAbaAtiva] = useState('dashboard');
  const [novaPessoa, setNovaPessoa] = useState('');
  
  // Estado para nova transação
  const [novaTransacao, setNovaTransacao] = useState({
    devedorId: '',
    credorId: '',
    valor: '',
    descricao: '',
    data: new Date().toISOString().split('T')[0],
    local: ''
  });

  // Função para adicionar uma nova pessoa
  const adicionarPessoa = () => {
    if (novaPessoa.trim() === '') return;
    
    const cores = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16'];
    const novaCor = cores[pessoas.length % cores.length];
    
    const nova = {
      id: pessoas.length + 1,
      nome: novaPessoa,
      cor: novaCor
    };
    
    setPessoas([...pessoas, nova]);
    setNovaPessoa('');
  };

  // Função para adicionar uma nova transação
  const adicionarTransacao = () => {
    if (
      novaTransacao.devedorId === '' ||
      novaTransacao.credorId === '' ||
      novaTransacao.valor === '' ||
      novaTransacao.descricao === '' ||
      novaTransacao.devedorId === novaTransacao.credorId
    ) {
      alert('Preencha todos os campos corretamente!');
      return;
    }
    
    const nova = {
      id: transacoes.length + 1,
      devedorId: parseInt(novaTransacao.devedorId),
      credorId: parseInt(novaTransacao.credorId),
      valor: parseFloat(novaTransacao.valor),
      descricao: novaTransacao.descricao,
      data: novaTransacao.data,
      local: novaTransacao.local,
      quitada: false
    };
    
    setTransacoes([...transacoes, nova]);
    
    // Reset do formulário
    setNovaTransacao({
      devedorId: '',
      credorId: '',
      valor: '',
      descricao: '',
      data: new Date().toISOString().split('T')[0],
      local: ''
    });
  };

  // Função para quitar uma dívida
  const quitarDivida = (id) => {
    setTransacoes(transacoes.map(t => 
      t.id === id ? { ...t, quitada: true } : t
    ));
  };

  // Função para calcular saldos entre pares
  const calcularSaldos = () => {
    const saldos = {};
    
    // Inicializar saldos para todos os pares
    pessoas.forEach(p1 => {
      pessoas.forEach(p2 => {
        if (p1.id !== p2.id) {
          const chave = [p1.id, p2.id].sort().join('-');
          if (!saldos[chave]) {
            saldos[chave] = {
              pessoa1: p1,
              pessoa2: p2,
              saldo: 0
            };
          }
        }
      });
    });
    
    // Calcular saldos baseado nas transações
    transacoes.forEach(t => {
      if (!t.quitada) {
        const chave = [t.devedorId, t.credorId].sort().join('-');
        if (saldos[chave]) {
          // Se a pessoa1 é a devedora, adiciona ao saldo
          if (saldos[chave].pessoa1.id === t.devedorId) {
            saldos[chave].saldo += t.valor;
          } else {
            saldos[chave].saldo -= t.valor;
          }
        }
      }
    });
    
    return Object.values(saldos);
  };

  // Função para obter o nome de uma pessoa pelo ID
  const obterNomePessoa = (id) => {
    const pessoa = pessoas.find(p => p.id === id);
    return pessoa ? pessoa.nome : 'Desconhecido';
  };

  // Função para obter a cor de uma pessoa pelo ID
  const obterCorPessoa = (id) => {
    const pessoa = pessoas.find(p => p.id === id);
    return pessoa ? pessoa.cor : '#CCCCCC';
  };

  // Renderização do Dashboard
  const renderDashboard = () => {
    const saldos = calcularSaldos();
    
    return (
      <div className="dashboard">
        <h2>Dashboard de Saldos</h2>
        <div className="saldos-grid">
          {saldos.map((saldo, index) => (
            <div key={index} className="saldo-card">
              <div className="pessoas-info">
                <div className="pessoa" style={{ color: saldo.pessoa1.cor }}>
                  {saldo.pessoa1.nome}
                </div>
                <div className="seta">⇄</div>
                <div className="pessoa" style={{ color: saldo.pessoa2.cor }}>
                  {saldo.pessoa2.nome}
                </div>
              </div>
              <div className={`valor-saldo ${saldo.saldo > 0 ? 'positivo' : saldo.saldo < 0 ? 'negativo' : 'zero'}`}>
                {saldo.saldo > 0 
                  ? `${saldo.pessoa1.nome} deve R$ ${Math.abs(saldo.saldo).toFixed(2)} para ${saldo.pessoa2.nome}`
                  : saldo.saldo < 0
                  ? `${saldo.pessoa2.nome} deve R$ ${Math.abs(saldo.saldo).toFixed(2)} para ${saldo.pessoa1.nome}`
                  : 'Contas quitadas'
                }
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Renderização do formulário de nova transação
  const renderNovaTransacao = () => {
    return (
      <div className="nova-transacao">
        <h2>Nova Transação</h2>
        <div className="formulario">
          <div className="campo">
            <label>Devedor:</label>
            <select 
              value={novaTransacao.devedorId} 
              onChange={(e) => setNovaTransacao({...novaTransacao, devedorId: e.target.value})}
            >
              <option value="">Selecione o devedor</option>
              {pessoas.map(pessoa => (
                <option key={pessoa.id} value={pessoa.id}>{pessoa.nome}</option>
              ))}
            </select>
          </div>
          
          <div className="campo">
            <label>Credor:</label>
            <select 
              value={novaTransacao.credorId} 
              onChange={(e) => setNovaTransacao({...novaTransacao, credorId: e.target.value})}
            >
              <option value="">Selecione o credor</option>
              {pessoas.map(pessoa => (
                <option key={pessoa.id} value={pessoa.id}>{pessoa.nome}</option>
              ))}
            </select>
          </div>
          
          <div className="campo">
            <label>Valor (R$):</label>
            <input 
              type="number" 
              step="0.01"
              value={novaTransacao.valor} 
              onChange={(e) => setNovaTransacao({...novaTransacao, valor: e.target.value})}
            />
          </div>
          
          <div className="campo">
            <label>Descrição:</label>
            <input 
              type="text" 
              value={novaTransacao.descricao} 
              onChange={(e) => setNovaTransacao({...novaTransacao, descricao: e.target.value})}
            />
          </div>
          
          <div className="campo">
            <label>Data:</label>
            <input 
              type="date" 
              value={novaTransacao.data} 
              onChange={(e) => setNovaTransacao({...novaTransacao, data: e.target.value})}
            />
          </div>
          
          <div className="campo">
            <label>Local (opcional):</label>
            <input 
              type="text" 
              value={novaTransacao.local} 
              onChange={(e) => setNovaTransacao({...novaTransacao, local: e.target.value})}
            />
          </div>
          
          <button 
            className="btn-adicionar" 
            onClick={adicionarTransacao}
            disabled={novaTransacao.devedorId === novaTransacao.credorId && novaTransacao.devedorId !== ''}
          >
            Adicionar Transação
          </button>
          
          {novaTransacao.devedorId === novaTransacao.credorId && novaTransacao.devedorId !== '' && (
            <p className="erro">Devedor e credor não podem ser a mesma pessoa!</p>
          )}
        </div>
      </div>
    );
  };

  // Renderização do histórico de transações
  const renderHistorico = () => {
    return (
      <div className="historico">
        <h2>Histórico de Transações</h2>
        <div className="transacoes-lista">
          {transacoes.map(transacao => (
            <div 
              key={transacao.id} 
              className={`transacao-card ${transacao.quitada ? 'quitada' : ''}`}
            >
              <div className="transacao-info">
                <div className="transacao-pessoas">
                  <span 
                    className="devedor" 
                    style={{ color: obterCorPessoa(transacao.devedorId) }}
                  >
                    {obterNomePessoa(transacao.devedorId)}
                  </span>
                  <span className="seta">→</span>
                  <span 
                    className="credor" 
                    style={{ color: obterCorPessoa(transacao.credorId) }}
                  >
                    {obterNomePessoa(transacao.credorId)}
                  </span>
                </div>
                <div className="transacao-detalhes">
                  <div className="valor">R$ {transacao.valor.toFixed(2)}</div>
                  <div className="descricao">{transacao.descricao}</div>
                  <div className="data-local">
                    {transacao.data} {transacao.local && `• ${transacao.local}`}
                  </div>
                </div>
              </div>
              <div className="transacao-acoes">
                {!transacao.quitada && (
                  <button 
                    className="btn-quitar"
                    onClick={() => quitarDivida(transacao.id)}
                  >
                    Quitar
                  </button>
                )}
                {transacao.quitada && (
                  <span className="status-quitada">Quitada</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Renderização do gerenciamento de pessoas
  const renderPessoas = () => {
    return (
      <div className="pessoas">
        <h2>Gerenciar Pessoas</h2>
        <div className="adicionar-pessoa">
          <input 
            type="text" 
            value={novaPessoa} 
            onChange={(e) => setNovaPessoa(e.target.value)}
            placeholder="Nome da nova pessoa"
            onKeyPress={(e) => e.key === 'Enter' && adicionarPessoa()}
          />
          <button onClick={adicionarPessoa}>Adicionar</button>
        </div>
        <div className="pessoas-lista">
          {pessoas.map(pessoa => (
            <div key={pessoa.id} className="pessoa-card">
              <div 
                className="pessoa-avatar" 
                style={{ backgroundColor: pessoa.cor }}
              ></div>
              <div className="pessoa-nome">{pessoa.nome}</div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>💰 Controle de Dívidas P2P</h1>
        <p>Gerencie dívidas entre amigos e familiares</p>
      </header>
      
      <nav className="app-nav">
        <button 
          className={abaAtiva === 'dashboard' ? 'ativo' : ''}
          onClick={() => setAbaAtiva('dashboard')}
        >
          Dashboard
        </button>
        <button 
          className={abaAtiva === 'nova-transacao' ? 'ativo' : ''}
          onClick={() => setAbaAtiva('nova-transacao')}
        >
          Nova Transação
        </button>
        <button 
          className={abaAtiva === 'historico' ? 'ativo' : ''}
          onClick={() => setAbaAtiva('historico')}
        >
          Histórico
        </button>
        <button 
          className={abaAtiva === 'pessoas' ? 'ativo' : ''}
          onClick={() => setAbaAtiva('pessoas')}
        >
          Pessoas
        </button>
      </nav>
      
      <main className="app-main">
        {abaAtiva === 'dashboard' && renderDashboard()}
        {abaAtiva === 'nova-transacao' && renderNovaTransacao()}
        {abaAtiva === 'historico' && renderHistorico()}
        {abaAtiva === 'pessoas' && renderPessoas()}
      </main>
    </div>
  );
};

export default App;