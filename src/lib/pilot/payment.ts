export const wallets = [
  [2, 1, 1],
  [2, 2, 1],
  [5, 1],
];
export const methods = [
  "Contei de um em um",
  "Somei os valores",
  "Usei outro jeito",
] as const;
export const prompt =
  "Um caderno custa cinco reais. Qual grupo paga o preço exato?";
export const spoken = [
  "Dois reais, um real e um real",
  "Dois reais, dois reais e um real",
  "Cinco reais e um real",
];
export const explanation =
  "Grupo B. Dois reais mais dois reais mais um real são cinco reais.";
export function paysExactly(choice: number) {
  return wallets[choice].reduce((sum, v) => sum + v, 0) === 5;
}
