export async function getPrendas({ signal } = {}) {
  const response = await fetch('/api/prendas', { method: 'GET', signal });
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || `La consulta de prendas falló con estado ${response.status}.`);
  }
  if (!Array.isArray(data)) {
    throw new Error('El servicio de prendas no devolvió una lista válida.');
  }

  return data.map(prenda => prenda?.json ?? prenda);
}
