import type { Preview } from '@storybook/react-vite'
import '../src/index.css'
import '../src/ecosystem/ecosystem.css'
import '../src/demo/consumer.css'

const preview: Preview = {
  parameters: { controls: { expanded: true }, a11y: { test: 'error' } },
}

export default preview
