// Inventory helper utilities

export function deductMaterial(inventoryItem, usedQuantity) {
  const qty = Number(usedQuantity) || 0;
  inventoryItem.quantity = Math.max(0, (inventoryItem.quantity || 0) - qty);
  return inventoryItem.quantity;
}

export function isLowStock(inventoryItem) {
  const threshold = inventoryItem.lowThreshold ?? 0;
  return (inventoryItem.quantity || 0) <= threshold;
}

export function computeMaterialUsageForOrder(order) {
  // Returns summary of materials used based on layers and size
  const { lengthCm, widthCm, layers } = order;
  return (layers || []).map((layer) => ({
    layerId: layer.layerId,
    materialType: layer.materialType,
    thicknessCm: layer.thicknessCm,
    // cubic cm used for the layer
    usedCubicCm: (Number(lengthCm) || 0) * (Number(widthCm) || 0) * (Number(layer.thicknessCm) || 0)
  }));
}
