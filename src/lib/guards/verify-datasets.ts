import { regions, municipalities } from "@/lib/data";

export function verifyDatasets() {
  const regionIds = new Set(regions.map(r => r.id));
  const invalidMunicipalities = municipalities.filter(m => !regionIds.has(m.regionId));

  if (invalidMunicipalities.length > 0) {
    const invalidIds = invalidMunicipalities.map(m => `Municipio: ${m.name} (id: ${m.id}), regionId: ${m.regionId}`).join(", ");
    throw new Error(`Error de integridad de datos: Se encontraron municipios con regionId inválido. ${invalidIds}`);
  }
}
