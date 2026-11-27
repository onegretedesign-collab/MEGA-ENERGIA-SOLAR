import React, { useState } from 'react';
import { motion } from 'motion/react';
import { BatteryCharging, Building2, Cpu, Grid3X3, Sun, UtilityPole } from 'lucide-react';
import type { SystemType } from '../../types/solar';

interface NodeInfo {
  id: string;
  label: string;
  metric: string;
  detail: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}

export function SolarFlowDiagram() {
  const [mode, setMode] = useState<SystemType>('ON-GRID');
  const [activeNode, setActiveNode] = useState<string>('panels');

  const nodes: NodeInfo[] = [
    {
      id: 'sun',
      label: 'Irradiação Solar',
      metric: '5,5 kWh/m²·dia',
      detail: 'Quirinópolis e o estado de Goiás possuem um dos maiores índices de insolação do Brasil.',
      icon: Sun,
      accent: 'text-[#FFB703] border-[#FFB703]/30 bg-[#FFB703]/10',
    },
    {
      id: 'panels',
      label: 'Painéis Solares',
      metric: 'Módulos 550W',
      detail: 'Células monocristalinas convertem a luz do sol em energia elétrica em corrente contínua (CC).',
      icon: Grid3X3,
      accent: 'text-[#FF9500] border-[#FF9500]/30 bg-[#FF9500]/10',
    },
    {
      id: 'inverter',
      label: mode === 'ON-GRID' ? 'Inversor Interativo' : 'Inversor Híbrido',
      metric: 'Eficiência 98,4%',
      detail:
        mode === 'ON-GRID'
          ? 'Converte corrente contínua em corrente alternada sincronizada com a rede e monitora a geração pelo celular.'
          : 'Gerencia a energia dos painéis, carrega o banco de baterias de lítio e mantém cargas críticas sempre ligadas.',
      icon: Cpu,
      accent: 'text-sky-300 border-sky-400/30 bg-sky-400/10',
    },
    {
      id: 'property',
      label: 'Imóvel / Empresa',
      metric: 'Até 90% Economia',
      detail: 'A energia limpa abastece imediatamente climatização, motores, câmaras frias e eletrodomésticos.',
      icon: Building2,
      accent: 'text-[#14C38E] border-[#14C38E]/30 bg-[#14C38E]/10',
    },
    {
      id: 'grid',
      label: mode === 'ON-GRID' ? 'Rede Elétrica' : 'Banco de Baterias',
      metric: mode === 'ON-GRID' ? 'Créditos 60 meses' : 'Autonomia 24h',
      detail:
        mode === 'ON-GRID'
          ? 'O excedente gerado durante o dia é injetado na concessionária e vira créditos para abater o consumo noturno.'
          : 'O excedente recarrega baterias LiFePO4 garantindo operação contínua à noite e em locais sem rede pública.',
      icon: mode === 'ON-GRID' ? UtilityPole : BatteryCharging,
      accent:
        mode === 'ON-GRID'
          ? 'text-amber-300 border-amber-300/30 bg-amber-300/10'
          : 'text-emerald-300 border-emerald-400/30 bg-emerald-400/10',
    },
  ];

  const selected = nodes.find((n) => n.id === activeNode) ?? nodes[1];

  return (
    <section className="bg-[#0B1622] text-white py-20 border-y border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FFB703] mb-2.5">
              ENERGIA EM MOVIMENTO
            </p>
            <h2 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-balance">
              Veja como a energia do sol vira economia em tempo real.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Modo do diagrama de fluxo solar"
            className="inline-flex p-1 rounded-full bg-white/6 border border-white/12 self-start"
          >
            {(['ON-GRID', 'OFF-GRID'] as const).map((option) => (
              <button
                key={option}
                type="button"
                role="tab"
                aria-selected={mode === option}
                onClick={() => setMode(option)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === option
                    ? 'bg-gradient-to-r from-[#FFB703] to-[#FF9500] text-[#0B1622]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {option === 'ON-GRID' ? 'Sistema ON-GRID' : 'Sistema OFF-GRID'}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Frosted Glass Pipeline */}
        <div className="relative rounded-[28px] bg-[#122234]/75 backdrop-blur-xl border border-white/12 p-6 sm:p-8 overflow-hidden">
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 120"
            className="hidden lg:block absolute top-[38%] left-0 w-full h-24 pointer-events-none"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="solarCurrentGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#FFB703" />
                <stop offset="55%" stopColor="#FF9500" />
                <stop offset="100%" stopColor="#14C38E" />
              </linearGradient>
            </defs>
            <path
              d="M 100 60 L 900 60"
              stroke="rgba(255,255,255,0.10)"
              strokeWidth="3.5"
              fill="none"
            />
            <path
              d="M 100 60 L 900 60"
              stroke="url(#solarCurrentGrad)"
              strokeWidth="3"
              strokeLinecap="round"
              fill="none"
              className="animate-solar-dash"
            />
          </svg>

          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {nodes.map((node, idx) => {
              const Icon = node.icon;
              const isSelected = node.id === activeNode;
              return (
                <motion.button
                  key={node.id}
                  type="button"
                  onClick={() => setActiveNode(node.id)}
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.16 }}
                  className={`text-left rounded-2xl p-5 border transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FFB703] ${
                    isSelected
                      ? 'bg-[#172B42] border-[#FFB703]/70 shadow-[0_8px_24px_rgba(0,0,0,0.28)]'
                      : 'bg-[#0B1622]/70 border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-11 h-11 rounded-xl border flex items-center justify-center ${node.accent}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="font-mono text-xs text-slate-400 tabular-nums">
                      0{idx + 1}
                    </span>
                  </div>
                  <p className="font-display font-semibold text-base text-white mb-1">
                    {node.label}
                  </p>
                  <p className="font-mono text-xs font-medium text-[#FFB703] tabular-nums">
                    {node.metric}
                  </p>
                </motion.button>
              );
            })}
          </div>

          <motion.div
            key={`${mode}-${selected.id}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            className="mt-6 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div>
              <p className="text-xs font-mono text-[#14C38E] mb-1">
                {mode} · Etapa ativa: {selected.label}
              </p>
              <p className="text-sm sm:text-base text-slate-200 max-w-3xl leading-relaxed">
                {selected.detail}
              </p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-xs text-slate-400">Indicador operacional</p>
              <p className="font-mono text-lg font-bold text-[#FFB703] tabular-nums">
                {selected.metric}
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
