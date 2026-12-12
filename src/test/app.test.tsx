import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import App from '../App'

function setup() {
  localStorage.clear()
  return render(<App />)
}

describe('Ruko app', () => {
  it('renders the hero and the Ruko greeting', async () => {
    setup()
    expect(await screen.findByRole('heading', { level: 1 })).toBeTruthy()
    // Default language is Hindi, so Ruko greets in Hindi.
    expect(screen.getAllByText(/मैं रुको हूँ/).length).toBeGreaterThan(0)
  })

  it('analyses a scam SMS end to end and shows a verdict card', async () => {
    setup()
    const box = document.querySelector('.composer textarea') as HTMLTextAreaElement
    expect(box).toBeTruthy()

    fireEvent.change(box, {
      target: {
        value:
          'Dear customer your SBI account will be blocked in 24 hours. Update KYC now: http://sbi-kyc-verify.xyz/login',
      },
    })
    fireEvent.click(document.querySelector('.send-btn') as HTMLButtonElement)

    await waitFor(
      () => {
        expect(document.querySelector('.verdict')).toBeTruthy()
      },
      { timeout: 4000 },
    )

    const verdict = document.querySelector('.verdict') as HTMLElement
    expect(verdict.textContent).toMatch(/स्कैम|scam/i)
    const score = Number(document.querySelector('.verdict-score')?.textContent?.replace(/\D/g, '') ?? 0)
    expect(score).toBeGreaterThan(60)
  })

  it('shows a safe verdict for a genuine bank message', async () => {
    setup()
    const box = document.querySelector('.composer textarea') as HTMLTextAreaElement
    fireEvent.change(box, {
      target: { value: 'Your HDFC Bank statement is ready in the app. Never share your OTP with anyone.' },
    })
    fireEvent.click(document.querySelector('.send-btn') as HTMLButtonElement)

    await waitFor(() => expect(document.querySelector('.verdict')).toBeTruthy(), { timeout: 4000 })
    expect(document.querySelector('.verdict-pill')?.getAttribute('data-v')).toBe('safe')
  })

  it('switches the whole UI language from the header picker', async () => {
    setup()
    const header = document.querySelector('.nav') as HTMLElement
    fireEvent.click(within(header).getByRole('button', { name: /हिन्दी/ }))
    const menu = await screen.findByRole('listbox')
    fireEvent.click(within(menu).getByText('English', { selector: 'small' }))
    await waitFor(() => {
      expect(screen.getAllByText(/I'm Ruko|What can I help/i).length).toBeGreaterThan(0)
    })
    expect(document.documentElement.lang).toBe('en')
  })

  it('renders every marketing section without crashing', () => {
    setup()
    expect(document.querySelector('#checks')).toBeTruthy()
    expect(document.querySelector('#languages')).toBeTruthy()
    expect(document.querySelector('#meet')).toBeTruthy()
    expect(document.querySelector('#faq')).toBeTruthy()
    expect(document.querySelectorAll('.lang-tile').length).toBeGreaterThanOrEqual(13)
    expect(document.querySelectorAll('.sample-card').length).toBe(6)
  })

  it('opens the avatar mood picker and changes state', async () => {
    setup()
    const buttons = document.querySelectorAll('.mood-btn')
    expect(buttons.length).toBe(6)
    const danger = Array.from(document.querySelectorAll('.mood-btn')).find((b) =>
      /खतरा|Danger/.test(b.textContent ?? ''),
    ) as HTMLButtonElement
    expect(danger).toBeTruthy()
    fireEvent.click(danger)
    await waitFor(() => expect(danger.getAttribute('data-active')).toBe('true'))
  })
})
