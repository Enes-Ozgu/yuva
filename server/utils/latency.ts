/** Gerçek bir ağ isteği hissi için küçük bir gecikme (loading/skeleton durumları görünsün). */
export const simulateLatency = (ms = 200): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms + Math.random() * 150))
