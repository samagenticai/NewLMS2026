import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { DollarSign, TrendingUp, Calendar, Filter, Download, Eye } from 'lucide-react';

const Earnings = ({ user }) => {
  const [earningsData, setEarningsData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [filterPeriod, setFilterPeriod] = useState('all');

  useEffect(() => {
    fetchEarnings();
    const interval = setInterval(fetchEarnings, 15000); // refresh every 15s
    return () => clearInterval(interval);
  }, [filterPeriod]);

  const fetchEarnings = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/payment/teacher', { withCredentials: true });
      setEarningsData(response.data);
    } catch (err) {
      console.error('Error fetching earnings:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg text-gray-500">Loading earnings data...</div>
      </div>
    );
  }

  if (!earningsData) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Unable to load earnings data</p>
      </div>
    );
  }

  const { payments, summary = {}, perCourse = [], perStudent = [], dateWise = [] } = earningsData;
  const paymentsList = Array.isArray(payments) ? payments : [];
  const safeSummary = {
    totalEarnings: summary.totalEarnings || 0,
    monthlyEarnings: summary.monthlyEarnings || 0,
    totalAmount: summary.totalAmount || 0,
    transactionCount: summary.transactionCount || 0
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-900">Earnings & Revenue</h2>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
            <Download size={16} />
            Export Report
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Total Earnings */}
        <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-lg p-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-600 text-sm font-medium mb-2">Total Earnings</p>
              <h3 className="text-4xl font-bold text-green-600">
                {formatCurrency(safeSummary.totalEarnings)}
              </h3>
            </div>
            <div className="p-3 bg-green-200 rounded-lg">
              <DollarSign size={24} className="text-green-600" />
            </div>
          </div>
        </div>

        {/* Monthly Earnings */}
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg p-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-600 text-sm font-medium mb-2">Monthly Earnings</p>
              <h3 className="text-4xl font-bold text-blue-600">
                {formatCurrency(safeSummary.monthlyEarnings)}
              </h3>
            </div>
            <div className="p-3 bg-blue-200 rounded-lg">
              <Calendar size={24} className="text-blue-600" />
            </div>
          </div>
        </div>

        {/* Total Revenue Generated */}
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-lg p-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-600 text-sm font-medium mb-2">Total Revenue</p>
              <h3 className="text-4xl font-bold text-purple-600">
                {formatCurrency(safeSummary.totalAmount)}
              </h3>
            </div>
            <div className="p-3 bg-purple-200 rounded-lg">
              <TrendingUp size={24} className="text-purple-600" />
            </div>
          </div>
        </div>

        {/* Transaction Count */}
        <div className="bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-200 rounded-lg p-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-600 text-sm font-medium mb-2">Total Sales</p>
              <h3 className="text-4xl font-bold text-orange-600">
                {safeSummary.transactionCount}
              </h3>
            </div>
            <div className="p-3 bg-orange-200 rounded-lg">
              <Eye size={24} className="text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Transaction History */}
      <div className="bg-white rounded-lg shadow border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-xl font-bold text-gray-900">Transaction History</h3>
          <p className="text-gray-600 mt-1">Detailed breakdown of all your earnings from old and new students</p>
        </div>

        <div className="overflow-x-auto">
          {paymentsList.length === 0 ? (
            <div className="p-12 text-center">
              <DollarSign size={48} className="mx-auto text-gray-300 mb-4" />
              <h4 className="text-lg font-medium text-gray-900 mb-2">No earnings yet</h4>
              <p className="text-gray-500">Your earnings will appear here once students enroll in your courses</p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Course</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Course Price</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Your Share (60%)</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {paymentsList.map((payment) => (
                  <tr key={payment._id || `${payment.student?._id}-${payment.course?._id}-${payment.createdAt}`} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(payment.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{payment.student?.name || 'Unknown Student'}</div>
                      <div className="text-sm text-gray-500">{payment.student?.email || '-'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {payment.course?.title || 'Unknown Course'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(payment.amount || 0)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-medium text-green-600">
                        {formatCurrency(payment.teacherEarnings || 0)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                        {payment.status || 'unknown'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Per Course Breakup */}
      <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-3">Per Course Earnings</h3>
        {perCourse.length === 0 ? (
          <p className="text-gray-500">No course earnings data yet</p>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Course</th>
                <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Enrollments</th>
                <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Total Sales</th>
                <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Teacher Share</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {perCourse.map((course) => (
                <tr key={course.courseId} className="hover:bg-gray-50">
                  <td className="px-4 py-2 text-sm text-gray-900">{course.courseTitle}</td>
                  <td className="px-4 py-2 text-sm text-right">{course.enrollments}</td>
                  <td className="px-4 py-2 text-sm text-right">{formatCurrency(course.totalSales)}</td>
                  <td className="px-4 py-2 text-sm text-right">{formatCurrency(course.totalEarnings)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Per Student Breakup */}
      <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-3">Per Student Payments</h3>
        {perStudent.length === 0 ? (
          <p className="text-gray-500">No student earnings data yet</p>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Payments</th>
                <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Total Paid</th>
                <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Teacher Share</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {perStudent.map((student) => (
                <tr key={student.studentId} className="hover:bg-gray-50">
                  <td className="px-4 py-2 text-sm text-gray-900">{student.studentName}</td>
                  <td className="px-4 py-2 text-sm text-gray-500">{student.studentEmail}</td>
                  <td className="px-4 py-2 text-sm text-right">{student.payments}</td>
                  <td className="px-4 py-2 text-sm text-right">{formatCurrency(student.totalPaid)}</td>
                  <td className="px-4 py-2 text-sm text-right">{formatCurrency(student.totalEarnings)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Date-wise breakdown */}
      <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-3">Date-wise Transactions</h3>
        {dateWise.length === 0 ? (
          <p className="text-gray-500">No date-wise data yet</p>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Transactions</th>
                <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Total Sales</th>
                <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Teacher Share</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {dateWise.map((row) => (
                <tr key={row.date} className="hover:bg-gray-50">
                  <td className="px-4 py-2 text-sm text-gray-900">{formatDate(row.date)}</td>
                  <td className="px-4 py-2 text-sm text-right">{row.transactions}</td>
                  <td className="px-4 py-2 text-sm text-right">{formatCurrency(row.totalSales)}</td>
                  <td className="px-4 py-2 text-sm text-right">{formatCurrency(row.totalEarnings)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Earnings;
