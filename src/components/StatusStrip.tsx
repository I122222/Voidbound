import React from 'react';
import { Flame, ShieldAlert, ShieldOff, Skull, Sparkles, Swords, Zap } from 'lucide-react';
import type { StatusMap } from '../game/types';

export const StatusStrip: React.FC<{ statuses: StatusMap }> = ({ statuses }) => {
  const rawEntries: Array<{
    key: keyof StatusMap;
    value: number;
    label: string;
    hint: string;
    color: string;
    icon: React.ReactNode;
  }> = [
    {
      key: 'fury',
      value: statuses.fury,
      label: 'Fury',
      hint: `Fury ${statuses.fury}: +${statuses.fury} Attack damage`,
      color: 'text-[#e8a948] border-[#6b4d23] bg-[#1e170f]',
      icon: <Swords className="w-3.5 h-3.5" aria-hidden="true" />,
    },
    {
      key: 'thorns',
      value: statuses.thorns,
      label: 'Thorns',
      hint: `Thorns ${statuses.thorns}: Deals ${statuses.thorns} damage back whenever struck by an Attack`,
      color: 'text-[#d9a86c] border-[#664b2c] bg-[#1c1610]',
      icon: <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />,
    },
    {
      key: 'poison',
      value: statuses.poison,
      label: 'Poison',
      hint: `Poison ${statuses.poison}: Takes ${statuses.poison} damage ignoring Block at turn start, decays by 1`,
      color: 'text-[#5cd69a] border-[#235c42] bg-[#0f1f18]',
      icon: <Skull className="w-3.5 h-3.5" aria-hidden="true" />,
    },
    {
      key: 'burn',
      value: statuses.burn,
      label: 'Burn',
      hint: `Burn ${statuses.burn}: Takes ${statuses.burn} fire damage at round end, then halves`,
      color: 'text-[#f08c4f] border-[#6b361c] bg-[#21130e]',
      icon: <Flame className="w-3.5 h-3.5" aria-hidden="true" />,
    },
    {
      key: 'weakness',
      value: statuses.weakness,
      label: 'Weak',
      hint: `Weakness (${statuses.weakness}t): Deals 25% less Attack damage`,
      color: 'text-[#9aa8e8] border-[#39426e] bg-[#141726]',
      icon: <Zap className="w-3.5 h-3.5" aria-hidden="true" />,
    },
    {
      key: 'vulnerable',
      value: statuses.vulnerable,
      label: 'Vuln',
      hint: `Vulnerable (${statuses.vulnerable}t): Takes 50% more Attack damage`,
      color: 'text-[#e5737e] border-[#6b2833] bg-[#241116]',
      icon: <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />,
    },
    {
      key: 'frail',
      value: statuses.frail,
      label: 'Frail',
      hint: `Frail (${statuses.frail}t): Gains 25% less Block from cards`,
      color: 'text-[#9ecae0] border-[#2c5063] bg-[#101c24]',
      icon: <ShieldOff className="w-3.5 h-3.5" aria-hidden="true" />,
    },
  ];

  const entries = rawEntries.filter((item) => item.value > 0);
  if (entries.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center justify-center gap-1.5">
      {entries.map((item) => (
        <span
          key={item.key}
          title={item.hint}
          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-xs font-mono tabular-nums ${item.color}`}
        >
          {item.icon}
          <span>{item.value}</span>
          <span className="font-sans text-[11px] font-medium">{item.label}</span>
        </span>
      ))}
    </div>
  );
};
