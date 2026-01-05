// Price calculation logic per spec:
// Layer Price = Length × Width × Layer Thickness × Layer Rate
// Total Mattress Price = Sum of all layer prices

export function calculateLayerPrice({ lengthCm, widthCm, thicknessCm, ratePerCubicCm }) {
  const L = Number(lengthCm) || 0;
  const W = Number(widthCm) || 0;
  const T = Number(thicknessCm) || 0;
  const R = Number(ratePerCubicCm) || 0;
  return L * W * T * R;
}

export function calculateTotalPrice(layers, lengthCm, widthCm) {
  return (layers || []).reduce((sum, layer) => {
    return sum + calculateLayerPrice({
      lengthCm,
      widthCm,
      thicknessCm: layer.thicknessCm,
      ratePerCubicCm: layer.ratePerCubicCm
    });
  }, 0);
}

export function calculateTotalPriceWithRole(layers, lengthCm, widthCm, role = 'CUSTOMER') {
  return (layers || []).reduce((sum, layer) => {
    const rate = role === 'RETAILER' && layer.retailerRatePerCubicCm != null ? layer.retailerRatePerCubicCm : layer.ratePerCubicCm;
    return sum + calculateLayerPrice({ lengthCm, widthCm, thicknessCm: layer.thicknessCm, ratePerCubicCm: rate });
  }, 0);
}
