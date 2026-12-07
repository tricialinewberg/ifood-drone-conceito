import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { DetailDialog, NextButton, Stepper, Summary } from './components'

const meta = {
  title: 'iFood Drone / Consumer checkout',
  component: Stepper,
  decorators: [Story => <div className="dr-demo dr-panel" style={{ minHeight: 0 }}><Story /></div>],
} satisfies Meta<typeof Stepper>

export default meta
type Story = StoryObj<typeof meta>

export const Quantity: Story = { args: { name: 'Burger da Casa', quantity: 1, full: false, change: () => {} } }
export const CapacityReached: Story = { args: { ...Quantity.args!, quantity: 2, full: true } }

function CheckoutDemo() {
  const [open, setOpen] = useState(false)
  return <>
    <Summary cart={{ burger: 1 }} modality="drone">
      <NextButton onClick={() => setOpen(true)}>Revisar entrega</NextButton>
    </Summary>
    {open && <DetailDialog title="Revisar entrega" close={() => setOpen(false)}>
      <p>A previsão simulada é de 20–30 min.</p>
    </DetailDialog>}
  </>
}

export const CheckoutComposition: Story = {
  args: Quantity.args,
  render: () => <CheckoutDemo />,
}
