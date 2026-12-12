import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { RukoAvatar } from '../components/RukoAvatar'

describe('RukoAvatar', () => {
  it('renders all the character layers', () => {
    const { container } = render(<RukoAvatar state="idle" size={300} />)
    expect(container.querySelectorAll('.ruko-orb')).toHaveLength(1)
    expect(container.querySelectorAll('.ruko-eye')).toHaveLength(2)
    expect(container.querySelectorAll('.ruko-mouth')).toHaveLength(1)
    expect(container.querySelectorAll('.ruko-sheen')).toHaveLength(2)
    expect(container.querySelectorAll('.ruko-cheek')).toHaveLength(2)
    expect(container.querySelectorAll('.ruko-inner')).toHaveLength(1)
    expect(container.querySelectorAll('.ruko-halo')).toHaveLength(1)
    expect(container.querySelectorAll('.ruko-aura')).toHaveLength(1)
    expect(container.querySelector('.ruko-avatar')?.getAttribute('style')).toContain('300px')
  })

  it('shows listening ripples only while listening', () => {
    const listening = render(<RukoAvatar state="listening" size={200} />)
    expect(listening.container.querySelectorAll('.ruko-ripple')).toHaveLength(3)
    listening.unmount()

    const idle = render(<RukoAvatar state="idle" size={200} />)
    expect(idle.container.querySelectorAll('.ruko-ripple')).toHaveLength(0)
    idle.unmount()
  })

  it('shows thinking sparks and dots while thinking', () => {
    const { container } = render(<RukoAvatar state="thinking" size={200} />)
    expect(container.querySelectorAll('.ruko-spark')).toHaveLength(4)
    expect(container.querySelectorAll('.ruko-thinking span')).toHaveLength(3)
  })

  it('hides aura + effects in compact mode', () => {
    const { container } = render(<RukoAvatar state="speaking" size={42} compact />)
    expect(container.querySelectorAll('.ruko-aura')).toHaveLength(0)
    expect(container.querySelectorAll('.ruko-ripple')).toHaveLength(0)
    // The character itself must still be there
    expect(container.querySelectorAll('.ruko-eye')).toHaveLength(2)
  })

  it('uses a different palette per mood', () => {
    const safe = render(<RukoAvatar state="safe" size={200} />)
    const danger = render(<RukoAvatar state="alert" size={200} />)
    const safeBg = (safe.container.querySelector('.ruko-orb') as HTMLElement).style.background
    const dangerBg = (danger.container.querySelector('.ruko-orb') as HTMLElement).style.background
    expect(safeBg).not.toBe(dangerBg)
  })
})
