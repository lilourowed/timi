// =====================================================
// prices.js  -  precos
// - Pasta 1 (a PRIMEIRA)  = FIRST_PRICE (fixo, nunca muda)
// - ULTIMA pasta          = preco PROMO fixo definido no app.js (CONFIG.promo)
// - Pastas de POUCOS GIGAS (a descricao diz 2GB ate 10GB, ou "poucos gigas") = LOW_PRICE
// - Todas as outras = valor da lista HIGH ($35 a $80), SORTEADO DE NOVO cada vez que alguem entra/recarrega a pagina
// - Nenhum preco fica abaixo de $30
// =====================================================
(function () {
  var PRICES = [
    0,  // (ignorar, a contagem começa em 1)
    55, // pack 1
    30, // pack 2
    45, // pack 3
    35, // pack 4
    40, // pack 5
    35, // pack 6
    60, // pack 7
    45, // pack 8
    35, // pack 9
    35, // pack 10
    40, // pack 11
    35, // pack 12
    40, // pack 13
    50, // pack 14
    35, // pack 15
    40, // pack 16
    45, // pack 17
    40, // pack 18
    35, // pack 19
    40, // pack 20
    55, // pack 21
    40, // pack 22
    40, // pack 23
    60, // pack 24
    40, // pack 25
    45, // pack 26
    40, // pack 27
    35, // pack 28
    40, // pack 29
    50, // pack 30
    40, // pack 31
    45, // pack 32
    50, // pack 33
    45, // pack 34
    40, // pack 35
    40, // pack 36
    50, // pack 37
    40, // pack 38
// pack 39 (se for a promo, o preço vem do app.js)
  ];

  window.SEIIER_PRICE = function (n, low) {
    return PRICES[n] !== undefined ? PRICES[n] : 50;
  };
})();