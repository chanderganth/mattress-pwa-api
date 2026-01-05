export async function notifyAdminLowStock({ itemName, quantity }) {
  // Placeholder: implement your notification channel (email/push/SMS)
  console.log(`[ALERT] Low stock: ${itemName} remaining: ${quantity}`);
}

export async function notifyUser({ userId, message }) {
  // Placeholder: integrate FCM or other messaging later
  console.log(`[NOTIFY] to ${userId}: ${message}`);
}
