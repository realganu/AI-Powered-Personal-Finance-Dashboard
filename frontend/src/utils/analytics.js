import { formatShortDate } from './formatters'

export function getTotals(transactions) {
  return transactions.reduce(
    (acc, tx) => {
      const amount = Number(tx.amount) || 0
      if (amount < 0) return acc // Skip negative amounts
      
      if (tx.type === 'income') {
        acc.income += amount
        acc.balance += amount
      } else if (tx.type === 'expense') {
        acc.expenses += amount
        acc.balance -= amount
      }
      return acc
    },
    { income: 0, expenses: 0, balance: 0 },
  )
}

export function getCategoryBreakdown(transactions) {
  const totals = transactions
    .filter((tx) => tx.type === 'expense' && tx.category)
    .reduce((acc, tx) => {
      const amount = Number(tx.amount) || 0
      if (amount >= 0) {
        acc[tx.category] = (acc[tx.category] || 0) + amount
      }
      return acc
    }, {})

  return Object.entries(totals)
    .map(([name, value]) => ({
      name,
      value,
    }))
    .sort((a, b) => b.value - a.value)
}

export function getWeeklySpending(transactions) {
  const today = new Date()
  const days = Array.from({ length: 7 }).map((_, index) => {
    const date = new Date(today)
    date.setDate(today.getDate() - (6 - index))
    return {
      date,
      label: formatShortDate(date),
      total: 0,
    }
  })

  const start = new Date(days[0].date)
  start.setHours(0, 0, 0, 0)
  const end = new Date(days[6].date)
  end.setHours(23, 59, 59, 999)

  transactions
    .filter((tx) => tx.type === 'expense' && tx.date)
    .forEach((tx) => {
      try {
        const date = new Date(tx.date)
        if (!isNaN(date.getTime()) && date >= start && date <= end) {
          const dayIndex = days.findIndex(
            (item) => item.date.toDateString() === date.toDateString(),
          )
          if (dayIndex !== -1) {
            days[dayIndex].total += Number(tx.amount) || 0
          }
        }
      } catch (error) {
        console.warn('Invalid date for transaction:', tx.date)
      }
    })

  return days.map((day) => ({
    name: day.label,
    value: day.total,
  }))
}

export function getMonthlyComparison(transactions) {
  const months = Array.from({ length: 6 }).map((_, index) => {
    const date = new Date()
    date.setMonth(date.getMonth() - (5 - index))
    return {
      month: date.toLocaleDateString('en-US', { month: 'short' }),
      year: date.getFullYear(),
      total: 0,
    }
  })

  transactions
    .filter((tx) => tx.type === 'expense' && tx.date)
    .forEach((tx) => {
      try {
        const date = new Date(tx.date)
        if (!isNaN(date.getTime())) {
          const label = date.toLocaleDateString('en-US', { month: 'short' })
          const year = date.getFullYear()
          const month = months.find((item) => item.month === label && item.year === year)
          if (month) {
            month.total += Number(tx.amount) || 0
          }
        }
      } catch (error) {
        console.warn('Invalid date for transaction:', tx.date)
      }
    })

  return months.map((month) => ({
    name: month.month,
    value: month.total,
  }))
}

export function getMonthOverMonth(transactions, type) {
  const now = new Date()
  const currentMonth = now.getMonth()
  const currentYear = now.getFullYear()
  const previousDate = new Date(currentYear, currentMonth - 1, 1)
  const previousMonth = previousDate.getMonth()
  const previousYear = previousDate.getFullYear()

  const filterByType = (tx) => (type ? tx.type === type : true)

  const currentTotal = transactions
    .filter(filterByType)
    .filter((tx) => tx.date)
    .filter((tx) => {
      try {
        const date = new Date(tx.date)
        if (isNaN(date.getTime())) return false
        return date.getMonth() === currentMonth && date.getFullYear() === currentYear
      } catch (error) {
        return false
      }
    })
    .reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0)

  const previousTotal = transactions
    .filter(filterByType)
    .filter((tx) => tx.date)
    .filter((tx) => {
      try {
        const date = new Date(tx.date)
        if (isNaN(date.getTime())) return false
        return date.getMonth() === previousMonth && date.getFullYear() === previousYear
      } catch (error) {
        return false
      }
    })
    .reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0)

  const delta = currentTotal - previousTotal
  const change = previousTotal === 0 ? null : (delta / previousTotal) * 100

  return {
    current: currentTotal,
    previous: previousTotal,
    delta,
    change,
  }
}

export function getSavingsRate(transactions) {
  const totals = getTotals(transactions)
  if (!totals.income) {
    return null
  }
  return (totals.income - totals.expenses) / totals.income
}

export function getAverageDailyExpense(transactions, days = 30) {
  if (!days || days <= 0) return 0
  
  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - (days - 1))
  cutoff.setHours(0, 0, 0, 0)
  
  const total = transactions
    .filter((tx) => tx.type === 'expense' && tx.date)
    .filter((tx) => {
      try {
        const date = new Date(tx.date)
        return !isNaN(date.getTime()) && date >= cutoff
      } catch (error) {
        return false
      }
    })
    .reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0)
  
  return total / days
}

export function getRecentTransactions(transactions, count = 5) {
  return transactions.slice(0, count)
}
