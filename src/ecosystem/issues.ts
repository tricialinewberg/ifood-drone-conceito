import type { Incident } from './domain'

export const issueLabels: Record<Incident, [string, string]> = {
  station: ['Estação indisponível', 'Station unavailable'],
  packaging: ['Embalagem incompatível', 'Incompatible packaging'],
  weather: ['Interrupção meteorológica', 'Weather interruption'],
  area: ['Área de recebimento indisponível', 'Receiving area unavailable'],
  absent: ['Consumidor ausente', 'Recipient absent'],
  unconfirmed: ['Recebimento não confirmado', 'Receipt unconfirmed'],
}
export const issueSeverity = (issue: Incident) => ['weather', 'area', 'station'].includes(issue) ? 'high' : 'moderate'

