import type { Meta, StoryObj } from '@storybook/react-vite'
import { Alert, Empty, EventHistory, Metric, Status } from './ui'
import type { Delivery } from './domain'

const meta = {
  title: 'iFood Drone / Service status',
  component: Status,
  parameters: { layout: 'centered' },
  decorators: [Story => <div className="eco eco-panel" style={{ minHeight: 0 }}><Story /></div>],
} satisfies Meta<typeof Status>

export default meta
type Story = StoryObj<typeof meta>

const order: Delivery = {
  id: 'DR-EXAMPLE', address: 'jardim', cart: { burger: 1 }, version: 1,
  stage: 'confirmed', modality: 'drone', recovery: 'none', financial: 'simulated', checklist: [],
  history: [{ id: '1', orderId: 'DR-EXAMPLE', version: 1, at: '2026-12-05T12:00:00Z', actor: 'consumer',
    action: { type: 'place', address: 'jardim', cart: { burger: 1 }, consent: true, modality: 'drone' } }],
}

export const Confirmed: Story = { args: { order } }
export const Interrupted: Story = { args: { order: { ...order, recovery: 'interrupted', incident: 'weather' } } }
export const Completed: Story = { args: { order: { ...order, stage: 'delivered' } } }
export const OrderOverview: Story = {
  args: { order },
  render: ({ order }) => <section className="eco-panel">
    <h2>Estação Aurora</h2><dl className="eco-metrics"><Metric label="Pedidos ativos" value={1} /></dl>
    <Status order={order} /><EventHistory history={order.history} />
    <Alert>Estação pausada. Novas coletas estão bloqueadas.</Alert>
    <Empty>Nenhuma outra ocorrência na sessão.</Empty>
  </section>,
}
