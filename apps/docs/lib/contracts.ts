import contractsData from "@/lib/generated/contracts.json";

/**
 * El catálogo de contratos pesa ~235 kB. Importarlo desde un componente
 * `"use client"` lo metía entero en el bundle del navegador y lo hacía pagar
 * a cada ruta de docs, aunque cada página use un solo contrato. Aquí se lee
 * en el servidor y la página le pasa a su componente sólo la ficha que le
 * toca.
 */
export interface ContractInfo {
  name: string;
  type: string;
  files: string[];
  dependencies: string[];
  registryDependencies: string[];
  surface: string;
  api: string;
  anatomy: string;
  structure?: string;
  rules?: string;
  states: string;
  a11y?: string;
  checklist: string[];
  slots: string[];
  fields?: Record<string, string>;
}

export type Contracts = Record<string, ContractInfo>;

const contracts = contractsData as unknown as Contracts;

export function getContract(name: string): ContractInfo | undefined {
  return contracts[name];
}
