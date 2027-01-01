import { describe, expect, it } from 'vitest'
import type { Project, ProjectPayment, ProjectTask } from '@/types/database'
import { daysBetween, plainText, shapeProject, todayInMexico } from './client-data'

const project = { id: 'p', title_es: 'Tienda', status: 'in-progress', end_date: '2027-01-10', total_price: 1000, currency: 'MXN', updated_at: '2026-12-01T00:00:00Z' } as Project
const task = (completed: boolean, updated_at = '2026-12-02T00:00:00Z') => ({ title: 't', completed, updated_at }) as ProjectTask
const pay = (amount: number, status: string, payment_date: string | null, currency = 'MXN') => ({ amount, status, payment_date, currency }) as ProjectPayment

describe('shapeProject', () => {
  it('works out progress, money and the next payment', () => {
    const r = shapeProject(project, [task(true), task(false, '2026-12-20T00:00:00Z'), task(false)], [pay(300, 'pending', '2027-02-01'), pay(200, 'pending', '2027-01-05'), pay(500, 'completed', '2026-11-01'), pay(99, 'cancelled', '2026-11-01'), pay(50, 'completed', '2026-11-01', 'USD')], '2026-12-28')
    expect(r).toMatchObject({ tasks_done: 1, tasks_total: 3, progress_percent: 33, paid: 500, remaining: 500, days_until_delivery: 13, last_updated: '2026-12-20' })
    expect(r.next_payment).toMatchObject({ amount: 200, date: '2027-01-05', days_until_due: 8 })
  })

  it('says null instead of making up what is not recorded', () => {
    const r = shapeProject({ id: 'p' } as Project, [], [], '2026-12-28')
    expect(r).toMatchObject({ delivery_date: null, days_until_delivery: null, progress_percent: null, total_price: null, remaining: null, next_payment: null, last_updated: null })
  })

  it('keeps a passed date negative, and does not count days on a finished project', () => {
    expect(shapeProject({ ...project, end_date: '2026-12-18' }, [], [], '2026-12-28').days_until_delivery).toBe(-10)
    expect(shapeProject({ ...project, status: 'completed' }, [], [], '2026-12-28').days_until_delivery).toBeNull()
  })
})

it('counts days on the Mexico City calendar', () => {
  expect(todayInMexico(new Date('2026-12-29T03:00:00Z'))).toBe('2026-12-28')
  expect(daysBetween('2026-12-28', '2027-01-01T00:00:00Z')).toBe(4)
})

it('turns the contract into readable text', () => {
  expect(plainText('<style>a{}</style><h1>Garantía</h1><p>30 d&nbsp;ías &amp; <b>soporte</b></p><ul><li>Uno</li></ul>')).toBe('Garantía\n30 d ías & soporte\n- Uno')
})
