import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Wallet,
  Plus,
  Trash2,
  Calendar,
  X,
  AlertCircle,
  FileSpreadsheet,
  Upload,
  Download,
  DollarSign
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const Expenses = () => {
  const { token, user } = useAuth();
  
  // Data list
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState({ totalAmount: 0, byCategory: {}, monthlyTrends: [] });

  console.log("dfvss",expenses)
  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    category: 'food',
    description: '',
    amount: '',
    date: new Date().toISOString().split('T')[0]
  });

  // Bulk Import state
  const [csvFileContent, setCsvFileContent] = useState('');

  const fetchExpensesData = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      
      const listRes = await fetch('/api/expenses', { headers });
      const listData = await listRes.json();
      if (listData.success) setExpenses(listData.data);

      const sumRes = await fetch('/api/expenses/summary', { headers });
      const sumData = await sumRes.json();
      if (sumData.success) setSummary(sumData);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchExpensesData();
  }, [token]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCreateExpense = async (e) => {
    e.preventDefault();
    setFormError('');
    setLoading(true);

    try {
      const res = await fetch('/api/expenses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.success) {
        setFormData({
          category: 'food',
          description: '',
          amount: '',
          date: new Date().toISOString().split('T')[0]
        });
        setShowAddModal(false);
        fetchExpensesData();
      } else {
        setFormError(data.message || 'Error logging expense receipt');
      }
    } catch (err) {
      setFormError('Server connection error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteExpense = async (id) => {
    if (!window.confirm('Delete this ledger row?')) return;
    try {
      const res = await fetch(`/api/expenses/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        fetchExpensesData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // CSV Import parser (Frontend parsing with post batch)
  const handleCsvImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const text = event.target.result;
      const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
      
      // Assume header: Date, Category, Description, Amount
      // Skip header if it matches keywords
      let startIndex = 0;
      if (lines[0].toLowerCase().includes('category') || lines[0].toLowerCase().includes('amount')) {
        startIndex = 1;
      }

      let successCount = 0;
      for (let i = startIndex; i < lines.length; i++) {
        // Simple CSV splitter handling quotes
        const cols = lines[i].split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(c => c.replace(/^"|"$/g, '').trim());
        if (cols.length < 3) continue;

        const dateStr = cols[0] || new Date().toISOString();
        const categoryStr = cols[1].toLowerCase();
        const descStr = cols[2];
        const amtStr = parseFloat(cols[3]);

        if (isNaN(amtStr)) continue;

        // Basic verification of categories
        const validCategories = ['food', 'vegetables', 'milk', 'grocery', 'electricity', 'water', 'gas', 'maintenance', 'miscellaneous'];
        const category = validCategories.includes(categoryStr) ? categoryStr : 'miscellaneous';

        try {
          const res = await fetch('/api/expenses', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
              date: new Date(dateStr),
              category,
              description: descStr,
              amount: amtStr
            })
          });
          const result = await res.json();
          if (result.success) successCount++;
        } catch (err) {
          console.error('Row import failed', err);
        }
      }

      alert(`Successfully imported ${successCount} expense records.`);
      fetchExpensesData();
    };
    reader.readAsText(file);
  };

  const handleExportClick = () => {
    // Simply download the file via browser download linking
    window.open(`/api/reports/export/expenses?token=${token}`, '_blank');
    // Note: since /api/reports/export/expenses requires authorization header, we can also trigger download using fetch!
    // Let's implement fetch download for absolute safety:
    fetch('/api/reports/export/expenses', {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => res.blob())
    .then(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'expenses_report.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
    })
    .catch(err => console.error('Export download failed', err));
  };

  const categoryPieData = Object.keys(summary?.byCategory).map(k => ({
    name: k.charAt(0).toUpperCase() + k.slice(1),
    value: summary.byCategory[k]
  }));

  console.log(categoryPieData)


  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#3b82f6', '#f43f5e', '#14b8a6', '#6b7280'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Accounting & Expense Ledger</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Record mess supply catering invoices and utility receipts.</p>
        </div>
        <div className="flex gap-2 self-start sm:self-auto">
          {/* CSV Import */}
          <label className="inline-flex items-center gap-1.5 border border-border hover:bg-secondary px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer">
            <Upload className="h-4 w-4" />
            Import CSV
            <input type="file" accept=".csv" onChange={handleCsvImport} className="hidden" />
          </label>

          {/* CSV Export */}
          <button
            onClick={handleExportClick}
            className="inline-flex items-center gap-1.5 border border-border hover:bg-secondary px-3 py-2 rounded-xl text-xs font-semibold"
          >
            <Download className="h-4 w-4" />
            Export Ledger
          </button>

          <button
            onClick={() => { setFormError(''); setShowAddModal(true); }}
            className="inline-flex items-center gap-1.5 bg-primary text-primary-foreground hover:bg-primary/95 px-4 py-2 rounded-xl text-xs font-semibold shadow-sm shadow-primary/20"
          >
            <Plus className="h-4 w-4" />
            Add Receipt
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Category Share chart */}
        {categoryPieData.length > 0 && (
          <div className="bg-card border border-border rounded-2xl p-5 shadow-sm text-left lg:col-span-1">
            <h3 className="font-bold text-sm mb-4">Expenses Category Breakdown</h3>
            <div className="h-64 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {categoryPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `$${value}`} contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }} />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            {/* Total Indicator */}
            <div className="mt-4 pt-4 border-t border-border flex items-center justify-between text-xs">
              <span className="text-muted-foreground font-medium">Cumulative Spending</span>
              <strong className="text-sm font-extrabold text-foreground">${summary.totalAmount}</strong>
            </div>
          </div>
        )}

        {/* Ledger Table */}
        <div className={`bg-card border border-border rounded-2xl overflow-hidden shadow-sm text-left ${categoryPieData.length > 0 ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
          <div className="p-5 border-b border-border">
            <h2 className="text-base font-bold">Receipts Ledger</h2>
            <p className="text-xs text-muted-foreground">List of all registered expense invoices.</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/20 text-muted-foreground font-semibold text-xs uppercase tracking-wider">
                  <th className="p-4 pl-6">Date</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Description</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4 text-right pr-6">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {expenses.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-12 text-center text-muted-foreground">
                      No expense transactions logged in ledger.
                    </td>
                  </tr>
                ) : (
                  expenses.map(e => (
                    <tr key={e?._doc?._id} className="hover:bg-muted/10 transition-all">
                      <td className="p-4 pl-6 text-xs font-mono font-medium">
                        {new Date(e?._doc?.date).toLocaleDateString()}
                      </td>
                      <td className="p-4 capitalize text-xs">
                        <span className="inline-flex px-2 py-0.5 rounded-full border bg-secondary/50 font-medium">
                          {e?._doc?.category}
                        </span>
                      </td>
                      <td className="p-4 truncate max-w-[200px]" title={e.description}>
                        {e?._doc?.description}
                      </td>
                      <td className="p-4 font-mono font-semibold text-xs text-rose-500">
                        -${e?._doc?.amount}
                      </td>
                      <td className="p-4 text-right pr-6">
                        <button
                          onClick={() => handleDeleteExpense(e?._doc?._id)}
                          className="h-7 w-7 rounded-lg border border-destructive/20 hover:bg-destructive/10 text-destructive flex items-center justify-center transition-all inline-flex"
                          title="Remove Receipt"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add Receipt Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="fixed inset-0" onClick={() => setShowAddModal(false)} />
          <div className="bg-card border border-border rounded-2xl w-full max-w-sm z-50 p-6 shadow-2xl relative text-left">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute right-4 top-4 h-8 w-8 border border-border rounded-lg flex items-center justify-center hover:bg-secondary text-muted-foreground"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="font-bold text-base mb-2">Log Expense Receipt</h3>
            <p className="text-xs text-muted-foreground mb-4">Input receipt details for ledger booking.</p>

            {formError && (
              <div className="mb-4 bg-destructive/10 border border-destructive/20 text-destructive rounded-xl p-3 flex gap-2.5 text-xs">
                <AlertCircle className="h-4.5 w-4.5 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateExpense} className="space-y-4">
              <div>
                <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Expense Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  className="w-full bg-background border border-border px-3 py-2 text-sm rounded-xl focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="food">Food MESS</option>
                  <option value="vegetables">Mess Vegetables</option>
                  <option value="milk">Mess Milk supply</option>
                  <option value="grocery">Mess Grocery items</option>
                  <option value="electricity">Utility Electricity</option>
                  <option value="water">Utility Water supply</option>
                  <option value="gas">Mess Gas refills</option>
                  <option value="maintenance">Hostel Repairs</option>
                  <option value="miscellaneous">Miscellaneous expense</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Incurred Amount ($)</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="number"
                    name="amount"
                    step="0.01"
                    required
                    value={formData.amount}
                    onChange={handleInputChange}
                    className="w-full bg-background border border-border pl-8 pr-3 py-2 text-sm rounded-xl focus:outline-none"
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Booking Date</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="date"
                    name="date"
                    required
                    value={formData.date}
                    onChange={handleInputChange}
                    className="w-full bg-background border border-border pl-8 pr-3 py-2 text-xs rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-muted-foreground font-semibold mb-1.5 uppercase tracking-wider">Description</label>
                <textarea
                  name="description"
                  required
                  rows={2}
                  value={formData.description}
                  onChange={handleInputChange}
                  className="w-full bg-background border border-border px-3 py-2 text-sm rounded-xl focus:outline-none"
                  placeholder="Invoice details, supplier name, etc..."
                />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-border rounded-xl text-xs font-semibold hover:bg-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 bg-primary text-primary-foreground rounded-xl text-xs font-semibold hover:bg-primary/95 shadow-md shadow-primary/10 disabled:opacity-50"
                >
                  {loading ? 'Logging...' : 'Book Expense'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Expenses;
