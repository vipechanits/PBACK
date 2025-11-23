export default function TransactionHistory() {
  const transactions = [
    {
      id: '0x1234...',
      from: '0xabcd...',
      to: '0xef12...',
      amount: '100 USDT',
      type: 'sponsor',
      status: 'Confirmed',
      date: new Date().toLocaleDateString()
    },
    {
      id: '0x5678...',
      from: '0xabcd...',
      to: 'Admin',
      amount: '250 USDT',
      type: 'auto',
      status: 'Confirmed',
      date: new Date().toLocaleDateString()
    }
  ]

  return (
    <div className="tx-history">
      <h3>📝 Recent Transactions</h3>
      <table className="tx-table">
        <thead>
          <tr>
            <th>TX ID</th>
            <th>From</th>
            <th>To</th>
            <th>Amount</th>
            <th>Type</th>
            <th>Status</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx, idx) => (
            <tr key={idx}>
              <td>{tx.id}</td>
              <td>{tx.from}</td>
              <td>{tx.to}</td>
              <td>{tx.amount}</td>
              <td>{tx.type}</td>
              <td>
                <span className={`status-badge status-${tx.status.toLowerCase()}`}>
                  {tx.status}
                </span>
              </td>
              <td>{tx.date}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
