import React, { useState, useEffect } from 'react';
import { useAppStore } from '../../store/appStore';
import { QuickEntry } from '../transactions/QuickEntry';
import { SMSParser } from '../transactions/SMSParser';
import { TransactionModal } from '../transactions/TransactionModal';
import { ArrowUpRight, ArrowDownRight, ArrowRightLeft, Edit, Trash2, Search, Filter, X } from 'lucide-react';
import { formatCurrency } from '../../utils/currency';
import { Transaction } from '../../types';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';

const TransactionsView: React.FC = () => {
  const { transactions, categories, accounts, deleteTransaction, updateTransaction } = useAppStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [modalType, setModalType] = useState<'income' | 'expense' | 'transfer'>('expense');
  const [isQuickEntryOpen, setIsQuickEntryOpen] = useState(false);
  const [isSMSParserOpen, setIsSMSParserOpen] = useState(false);
  const [selectedTransactions, setSelectedTransactions] = useState<string[]>([]);
  const [isBulkCategoryModalOpen, setIsBulkCategoryModalOpen] = useState(false);
  const [bulkCategoryId, setBulkCategoryId] = useState('');

  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [accountFilter, setAccountFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Load filters from localStorage on mount
  useEffect(() => {
    const savedFilters = localStorage.getItem('transactionFilters');
    if (savedFilters) {
      const filters = JSON.parse(savedFilters);
      setSearchTerm(filters.searchTerm || '');
      setTypeFilter(filters.typeFilter || '');
      setCategoryFilter(filters.categoryFilter || '');
      setAccountFilter(filters.accountFilter || '');
      setDateFrom(filters.dateFrom || '');
      setDateTo(filters.dateTo || '');
    }
  }, []);

  // Save filters to localStorage whenever they change
  useEffect(() => {
    const filters = {
      searchTerm,
      typeFilter,
      categoryFilter,
      accountFilter,
      dateFrom,
      dateTo
    };
    localStorage.setItem('transactionFilters', JSON.stringify(filters));
  }, [searchTerm, typeFilter, categoryFilter, accountFilter, dateFrom, dateTo]);

  // Filter transactions based on current filters
  const filteredTransactions = transactions.filter(transaction => {
    // Search filter (description or amount)
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      const matchesDescription = transaction.description?.toLowerCase().includes(searchLower);
      const matchesAmount = transaction.amount.toString().includes(searchTerm);
      if (!matchesDescription && !matchesAmount) return false;
    }

    // Type filter
    if (typeFilter && transaction.type !== typeFilter) return false;

    // Category filter
    if (categoryFilter && transaction.categoryId !== categoryFilter) return false;

    // Account filter
    if (accountFilter && transaction.accountId !== accountFilter) return false;

    // Date range filter
    if (dateFrom || dateTo) {
      const transactionDate = new Date(transaction.date);
      if (dateFrom) {
        const fromDate = new Date(dateFrom);
        if (transactionDate < fromDate) return false;
      }
      if (dateTo) {
        const toDate = new Date(dateTo);
        toDate.setHours(23, 59, 59, 999); // End of day
        if (transactionDate > toDate) return false;
      }
    }

    return true;
  });

  // Clear all filters
  const clearFilters = () => {
    setSearchTerm('');
    setTypeFilter('');
    setCategoryFilter('');
    setAccountFilter('');
    setDateFrom('');
    setDateTo('');
  };

  const getCategoryName = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    return category ? category.name : 'Unknown';
  };

  const getAccountName = (accountId: string) => {
    const account = accounts.find(a => a.id === accountId);
    return account ? account.name : 'Unknown';
  };

  const formatAmount = (amount: number, type: string) => {
    const sign = type === 'income' ? '+' : type === 'expense' ? '-' : '';
    return `${sign}${formatCurrency(amount)}`;
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'income':
        return <ArrowDownRight className="w-4 h-4 text-green-600" />;
      case 'expense':
        return <ArrowUpRight className="w-4 h-4 text-red-600" />;
      case 'transfer':
        return <ArrowRightLeft className="w-4 h-4 text-blue-600" />;
      default:
        return null;
    }
  };

  const handleEdit = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setModalType(transaction.type);
    setIsModalOpen(true);
  };

  const handleDelete = (transaction: Transaction) => {
    if (window.confirm(`Are you sure you want to delete this ${transaction.type}?`)) {
      deleteTransaction(transaction.id);
    }
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingTransaction(null);
  };

  const handleSelectTransaction = (id: string) => {
    setSelectedTransactions(prev =>
      prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedTransactions.length === filteredTransactions.length) {
      setSelectedTransactions([]);
    } else {
      setSelectedTransactions(filteredTransactions.map(t => t.id));
    }
  };

  const handleBulkDelete = () => {
    if (window.confirm(`Are you sure you want to delete ${selectedTransactions.length} transactions?`)) {
      selectedTransactions.forEach(id => deleteTransaction(id));
      setSelectedTransactions([]);
    }
  };

  const handleBulkChangeCategory = () => {
    setIsBulkCategoryModalOpen(true);
  };

  const handleConfirmBulkCategoryChange = () => {
    if (bulkCategoryId) {
      selectedTransactions.forEach(id => updateTransaction(id, { categoryId: bulkCategoryId }));
      setSelectedTransactions([]);
      setIsBulkCategoryModalOpen(false);
      setBulkCategoryId('');
    }
  };

  return (
    <div className="p-4 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Transactions</h1>

      {/* Search and Filter Controls */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              type="text"
              placeholder="Search by description or amount..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2"
          >
            <Filter className="w-4 h-4" />
            <span>Filters</span>
          </Button>
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <div className="bg-gray-50 p-4 rounded-lg space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Type Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All Types</option>
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                  <option value="transfer">Transfer</option>
                </select>
              </div>

              {/* Category Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All Categories</option>
                  {categories.map(category => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </select>
              </div>

              {/* Account Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Account</label>
                <select
                  value={accountFilter}
                  onChange={(e) => setAccountFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All Accounts</option>
                  {accounts.map(account => (
                    <option key={account.id} value={account.id}>{account.name}</option>
                  ))}
                </select>
              </div>

              {/* Date From */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">From Date</label>
                <Input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                />
              </div>

              {/* Date To */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">To Date</label>
                <Input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                />
              </div>

              {/* Clear Filters */}
              <div className="flex items-end">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="flex items-center space-x-2 text-gray-600 hover:text-gray-800"
                >
                  <X className="w-4 h-4" />
                  <span>Clear Filters</span>
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      <QuickEntry
        isOpen={isQuickEntryOpen}
        onClose={() => setIsQuickEntryOpen(false)}
      />
      <SMSParser
        isOpen={isSMSParserOpen}
        onClose={() => setIsSMSParserOpen(false)}
      />

      {transactions.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <ArrowRightLeft className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No transactions yet</h3>
          <p className="text-gray-600">Start by adding your first transaction above or parsing an SMS.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={selectedTransactions.length === filteredTransactions.length && filteredTransactions.length > 0}
                onChange={handleSelectAll}
                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
              />
              <h2 className="text-lg font-semibold text-gray-900">Transaction History</h2>
              {selectedTransactions.length > 0 && (
                <span className="text-sm text-blue-600">({selectedTransactions.length} selected)</span>
              )}
            </div>
            {filteredTransactions.length !== transactions.length && (
              <span className="text-sm text-gray-600">
                Showing {filteredTransactions.length} of {transactions.length} transactions
              </span>
            )}
          </div>
          {filteredTransactions.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No transactions match your filters</h3>
              <p className="text-gray-600">Try adjusting your search criteria or clearing filters.</p>
            </div>
          ) : (
            filteredTransactions
              .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
              .map((transaction) => (
              <div key={transaction.id} className="bg-white p-4 rounded-lg shadow-sm border">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={selectedTransactions.includes(transaction.id)}
                      onChange={() => handleSelectTransaction(transaction.id)}
                      className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                    />
                    {getTransactionIcon(transaction.type)}
                    <div>
                      <p className="font-medium text-gray-900">{getCategoryName(transaction.categoryId)}</p>
                      <p className="text-sm text-gray-600">
                        {getAccountName(transaction.accountId)}
                        {transaction.toAccountId && ` → ${getAccountName(transaction.toAccountId)}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="text-right mr-2">
                      <p className={`font-semibold ${
                        transaction.type === 'income' ? 'text-green-600' :
                        transaction.type === 'expense' ? 'text-red-600' : 'text-blue-600'
                      }`}>
                        {formatAmount(transaction.amount, transaction.type)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(transaction.date).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex flex-col space-y-1">
                      <button
                        onClick={() => handleEdit(transaction)}
                        className="p-1 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                        title="Edit transaction"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(transaction)}
                        className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                        title="Delete transaction"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
                {transaction.description && (
                  <p className="text-sm text-gray-600 mt-2">{transaction.description}</p>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Bulk Actions */}
      {selectedTransactions.length > 0 && (
        <div className="flex items-center space-x-2 p-4 bg-blue-50 rounded-lg border">
          <Button variant="destructive" onClick={handleBulkDelete} className="flex items-center space-x-2">
            <Trash2 className="w-4 h-4" />
            <span>Delete Selected ({selectedTransactions.length})</span>
          </Button>
          <Button variant="outline" onClick={handleBulkChangeCategory} className="flex items-center space-x-2">
            <Edit className="w-4 h-4" />
            <span>Change Category</span>
          </Button>
        </div>
      )}

      {/* Transaction Modal for editing */}
      <TransactionModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        type={modalType}
        transaction={editingTransaction || undefined}
      />

      {/* Bulk Category Change Modal */}
      {isBulkCategoryModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Change Category for Selected Transactions</h3>
            <p className="text-sm text-gray-600 mb-4">
              This will update the category for {selectedTransactions.length} selected transactions.
            </p>
            <select
              value={bulkCategoryId}
              onChange={(e) => setBulkCategoryId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4"
            >
              <option value="">Select Category</option>
              {categories.map(category => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setIsBulkCategoryModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleConfirmBulkCategoryChange} disabled={!bulkCategoryId}>
                Change Category
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TransactionsView;