export const calcularTotales = registros => {
  let lens = 0, coatings = 0, tint = 0, clickFee = 0;
  for (const registro of registros) {
    lens += parseFloat(registro.LensPrice || 0);
    coatings += parseFloat(registro.CoatingsPrice || 0);
    tint += parseFloat(registro.TintPrice || 0);
    clickFee += parseFloat(registro.click_fee || 0);
  }
  return {
    totalLensPrice: lens.toFixed(2),
    totalCoatingsPrice: coatings.toFixed(2),
    totalTintPrice: tint.toFixed(2),
    totalClickFee: clickFee.toFixed(2)
  };
};
