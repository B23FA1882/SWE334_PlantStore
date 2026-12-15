import { useEffect, useRef } from 'react'
import { supabase } from '../lib/supabase'

const reviewAfterMs = 10 * 60 * 1000

function reviewTime(order) {
  if (order.status !== 'pending' || !order.payment_ref?.startsWith('botxon:') ||
      order.payment_ref === 'botxon:creating') return null
  const invoice = order.qpay_invoices
  if (!invoice || order.payment_ref !== 'botxon:' + invoice.invoice_id) return null
  const created = Date.parse(invoice.created_at)
  return Number.isFinite(created) ? created + reviewAfterMs : null
}

export function dueForReview(order, now = Date.now()) {
  const at = reviewTime(order)
  return at !== null && at <= now
}

// Only the customer's list changes. A failed check is not authorization to
// cancel a gateway invoice, delete an order or return reserved stock.
export function hideFailedOrder(orders, id, now) {
  return orders.filter(order => order.id !== id || !dueForReview(order, now))
}

export function useInvoiceReview(orders, setOrders, openId) {
  const reviewed = useRef(new Set())
  useEffect(() => {
    let stopped = false
    const timers = []
    for (const order of orders) {
      const at = reviewTime(order)
      // An open QR already has a 12-second status check.
      if (at === null || order.id === openId || reviewed.current.has(order.id)) continue
      const review = async () => {
        if (stopped || !dueForReview(order)) return
        try {
          const { data, error } = await supabase.functions.invoke('botxon-status', {
            body: { orderId: order.id },
          })
          if (stopped || error) return
          const now = Date.now()
          if (data?.status === 'failed') {
            setOrders(items => hideFailedOrder(items, order.id, now))
          } else if (data?.status === 'paid') {
            setOrders(items => items.map(item => item.id === order.id ? { ...item, status: 'paid' } : item))
          } else if (data?.status === 'pending') {
            reviewed.current.add(order.id)
          }
        } catch {
          // Keep the order visible if the status cannot be confirmed.
        }
      }
      timers.push(setTimeout(review, Math.max(0, at - Date.now())))
    }
    return () => {
      stopped = true
      timers.forEach(clearTimeout)
    }
  }, [orders, setOrders, openId])
}
