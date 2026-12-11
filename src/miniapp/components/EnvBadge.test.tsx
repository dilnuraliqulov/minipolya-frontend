import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { stubRuntimeConfig } from '../../test/runtimeConfig'
import { EnvBadge } from './EnvBadge'

describe('EnvBadge', () => {
  it('says STAGING on staging, and takes no taps', () => {
    stubRuntimeConfig({ appEnv: 'staging' })
    render(<EnvBadge />)
    const badge = screen.getByTestId('env-badge')
    expect(badge).toHaveTextContent('STAGING')
    expect(badge).toHaveClass('pointer-events-none', 'fixed')
  })

  it('is absent on prod and in a local build', () => {
    stubRuntimeConfig({ appEnv: 'prod' })
    const { unmount } = render(<EnvBadge />)
    expect(screen.queryByTestId('env-badge')).toBeNull()
    unmount()
    stubRuntimeConfig({ appEnv: '' })
    render(<EnvBadge />)
    expect(screen.queryByTestId('env-badge')).toBeNull()
  })
})
