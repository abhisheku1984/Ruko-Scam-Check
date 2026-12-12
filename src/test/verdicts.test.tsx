import { describe, expect, it } from 'vitest'
import { fireEvent, render, waitFor } from '@testing-library/react'
import App from '../App'

async function checkMessage(text: string) {
  localStorage.clear()
  render(<App />)
  const box = document.querySelector('.composer textarea') as HTMLTextAreaElement
  fireEvent.change(box, { target: { value: text } })
  fireEvent.click(document.querySelector('.send-btn') as HTMLButtonElement)
  await waitFor(() => expect(document.querySelector('.verdict')).toBeTruthy(), { timeout: 4000 })
  const card = document.querySelector('.verdict') as HTMLElement
  return {
    verdict: document.querySelector('.verdict-pill')?.getAttribute('data-v'),
    score: Number(document.querySelector('.verdict-score')?.textContent?.replace(/\D/g, '') ?? 0),
    text: card.textContent ?? '',
    chips: [...document.querySelectorAll('.verdict .chip')].map((c) => c.textContent),
    helpline: card.textContent?.includes('1930') ?? false,
  }
}

describe('verdict card rendering', () => {
  it('renders a danger card with categories and the 1930 helpline', async () => {
    const r = await checkMessage(
      'Dear customer your SBI account will be blocked in 24 hours. Update KYC now: http://sbi-kyc-verify.xyz/login',
    )
    expect(r.verdict).toBe('danger')
    expect(r.score).toBeGreaterThan(60)
    expect(r.chips.length).toBeGreaterThan(0)
    expect(r.helpline).toBe(true)
  })

  it('renders a safe card without the helpline prompt', async () => {
    const r = await checkMessage('Your OTP for txn is 1234. Do not share with anyone. -HDFC Bank')
    expect(r.verdict).toBe('safe')
    expect(r.helpline).toBe(false)
  })

  it('renders a suspicious card for a borderline message', async () => {
    const r = await checkMessage('We are hiring for amazon work from home, salary 30000 monthly, registration fee 199 only')
    expect(r.verdict).toBe('suspicious')
  })

  it('replies in Hindi when the UI is Hindi', async () => {
    const r = await checkMessage('मुझे OTP माँगने वाला फोन आया')
    expect(r.text).toMatch(/[ऀ-ॿ]/)
    expect(r.text).not.toMatch(/Looks suspicious|This is a scam/)
  })
})
