// sonhos.js — tipos de sonho, noites e definição da loja
const SONHOS = [
  { id: 'voar',    nome: 'Voar',    cor: '#4fd1ff' },
  { id: 'mar',     nome: 'Mar',     cor: '#2e9bff' },
  { id: 'praia',   nome: 'Praia',   cor: '#ffd34a' },
  { id: 'festa',   nome: 'Festa',   cor: '#ff6bd5' },
  { id: 'tesouro', nome: 'Tesouro', cor: '#ffb02e' },
  { id: 'jovem',   nome: 'Jovem',   cor: '#7dff8a' },
];

const NOITES = [
  { entregas: 3, tempo: 120, comedores: 0, velComedor: 0, chuva: 0 },
  { entregas: 5, tempo: 110, comedores: 1, velComedor: 55, chuva: 0.6 },
  { entregas: 6, tempo: 100, comedores: 2, velComedor: 75, chuva: 1 },
];

// custos por nível: índice 0 = preço do Nv2, índice 1 = preço do Nv3
const LOJA = {
  mochila: {
    nome: 'Mochila de Sonhos', max: 3, custos: [30, 70],
    desc: nv => ['Carrega 3 sonhos', 'Carrega 5 sonhos', 'Carrega 8 sonhos'][nv - 1],
    valor: nv => [3, 5, 8][nv - 1],
  },
  asa: {
    nome: 'Asa Veloz', max: 3, custos: [25, 60],
    desc: nv => ['Velocidade normal', 'Voa 25% mais rápido', 'Voa 50% mais rápido'][nv - 1],
    valor: nv => [1, 1.25, 1.5][nv - 1],
  },
  po: {
    nome: 'Pó do Sono', max: 3, custos: [40, 80],
    desc: nv => ['Sem pó ainda', 'Congela Comedores 3s · 1 uso/noite', 'Congela Comedores 3s · 2 usos/noite'][nv - 1],
    valor: nv => [0, 1, 2][nv - 1], // usos por noite
  },
};
