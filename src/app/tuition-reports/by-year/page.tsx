'use client'

import { useState, useEffect } from 'react'
import { Calendar, DollarSign, BookOpen, TrendingDown, TrendingUp, Minus } from 'lucide-react'
import Navigation from '@/components/Navigation'

interface ReportItem {
    majorId: string
    majorCode: string
    majorName: string
    facultyName: string
    schoolName: string
    universityName: string
    curriculumId: string
    curriculumCode: string
    curriculumName: string
    totalCredits: number
    creditPrice: number
    totalTuition: number
    academicYear: string
}

interface ReportResponse {
    academicYear: string
    yearStart: number
    tuitionUnit: {
        id: string
        code: string
        name: string
        amount: number
        currency: string
        effectiveDate: string | null
        expirationDate: string | null
    }
    data: ReportItem[]
    summary: {
        totalMajors: number
        minTuition: number
        maxTuition: number
        averageTuition: number
    }
}

export default function TuitionReportByYearPage() {
    const [academicYears, setAcademicYears] = useState<string[]>([])
    const [selectedYear, setSelectedYear] = useState<string>('')
    const [reportData, setReportData] = useState<ReportResponse | null>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        fetchAcademicYears()
    }, [])

    const fetchAcademicYears = async () => {
        try {
            const response = await fetch('/api/tuition-reports/academic-years')
            if (!response.ok) throw new Error('Failed to fetch academic years')
            const data = await response.json()
            setAcademicYears(data.academicYears)
            if (data.academicYears.length > 0) {
                setSelectedYear(data.academicYears[0])
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred')
        }
    }

    useEffect(() => {
        if (selectedYear) {
            fetchReport()
        }
    }, [selectedYear])

    const fetchReport = async () => {
        if (!selectedYear) {
            setReportData(null)
            return
        }

        setLoading(true)
        setError(null)
        setReportData(null)

        try {
            const response = await fetch(`/api/tuition-reports/by-academic-year?academicYear=${selectedYear}`)
            if (!response.ok) {
                const errorData = await response.json()
                throw new Error(errorData.error || 'Failed to fetch report')
            }
            const data = await response.json()
            setReportData(data)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred')
            setReportData(null)
        } finally {
            setLoading(false)
        }
    }

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
            minimumFractionDigits: 0
        }).format(amount)
    }

    if (loading && !reportData) {
        return (
            <div className="flex h-screen">
                <Navigation />
                <div className="flex-1 flex items-center justify-center">
                    <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
                </div>
            </div>
        )
    }

    return (
        <div className="flex h-screen">
            <Navigation />
            <div className="flex-1 overflow-y-auto">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Header */}
                    <div className="mb-8">
                        <div className="flex items-center gap-3 mb-2">
                            <Calendar className="h-8 w-8 text-blue-600" />
                            <h1 className="text-3xl font-bold text-gray-900">Báo Cáo Học Phí Theo Năm Học</h1>
                        </div>
                        <p className="text-gray-600">
                            Hiển thị học phí tối thiểu của tất cả các ngành trong một năm học
                        </p>
                    </div>

                    {/* Year Selector */}
                    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 mb-6">
                        <label htmlFor="academicYear" className="block text-sm font-medium text-gray-700 mb-2">
                            Chọn năm học
                        </label>
                        <div className="flex items-center gap-4">
                            <select
                                id="academicYear"
                                value={selectedYear}
                                onChange={(e) => setSelectedYear(e.target.value)}
                                className="w-full md:w-auto px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                disabled={loading || academicYears.length === 0}
                            >
                                <option value="">-- Chọn năm học --</option>
                                {academicYears.map(year => (
                                    <option key={year} value={year}>{year}</option>
                                ))}
                            </select>
                            {loading && (
                                <div className="flex items-center gap-2 text-blue-600">
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                                    <span className="text-sm">Đang tải...</span>
                                </div>
                            )}
                        </div>
                        {academicYears.length === 0 && (
                            <p className="mt-2 text-sm text-gray-500">
                                Chưa có năm học nào trong hệ thống. Vui lòng tạo chương trình đào tạo trước.
                            </p>
                        )}
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                            <div className="flex items-center gap-2 text-red-800">
                                <span className="font-medium">Lỗi:</span>
                                <span>{error}</span>
                            </div>
                        </div>
                    )}

                    {/* Report Content */}
                    {reportData && !error && (
                        <>
                            {/* Summary Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                                <div className="bg-blue-50 rounded-lg border border-blue-200 p-6">
                                    <div className="flex items-center gap-3 mb-2">
                                        <BookOpen className="h-6 w-6 text-blue-600" />
                                        <div className="text-sm text-blue-600 font-medium">Tổng số ngành</div>
                                    </div>
                                    <div className="text-2xl font-bold text-blue-900">
                                        {reportData.summary.totalMajors}
                                    </div>
                                </div>

                                <div className="bg-green-50 rounded-lg border border-green-200 p-6">
                                    <div className="flex items-center gap-3 mb-2">
                                        <TrendingDown className="h-6 w-6 text-green-600" />
                                        <div className="text-sm text-green-600 font-medium">Học phí tối thiểu</div>
                                    </div>
                                    <div className="text-2xl font-bold text-green-900">
                                        {formatCurrency(reportData.summary.minTuition)}
                                    </div>
                                </div>

                                <div className="bg-red-50 rounded-lg border border-red-200 p-6">
                                    <div className="flex items-center gap-3 mb-2">
                                        <TrendingUp className="h-6 w-6 text-red-600" />
                                        <div className="text-sm text-red-600 font-medium">Học phí tối đa</div>
                                    </div>
                                    <div className="text-2xl font-bold text-red-900">
                                        {formatCurrency(reportData.summary.maxTuition)}
                                    </div>
                                </div>

                                <div className="bg-purple-50 rounded-lg border border-purple-200 p-6">
                                    <div className="flex items-center gap-3 mb-2">
                                        <DollarSign className="h-6 w-6 text-purple-600" />
                                        <div className="text-sm text-purple-600 font-medium">Học phí trung bình</div>
                                    </div>
                                    <div className="text-2xl font-bold text-purple-900">
                                        {formatCurrency(reportData.summary.averageTuition)}
                                    </div>
                                </div>
                            </div>

                            {/* Tuition Unit Info */}
                            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 mb-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">Thông tin đơn vị học phí</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <span className="font-medium text-gray-700">Mã:</span>{' '}
                                        <span className="text-gray-900">{reportData.tuitionUnit.code}</span>
                                    </div>
                                    <div>
                                        <span className="font-medium text-gray-700">Tên:</span>{' '}
                                        <span className="text-gray-900">{reportData.tuitionUnit.name}</span>
                                    </div>
                                    <div>
                                        <span className="font-medium text-gray-700">Giá mỗi tín chỉ:</span>{' '}
                                        <span className="text-gray-900">{formatCurrency(reportData.tuitionUnit.amount)}</span>
                                    </div>
                                    <div>
                                        <span className="font-medium text-gray-700">Đơn vị:</span>{' '}
                                        <span className="text-gray-900">{reportData.tuitionUnit.currency}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Data Table */}
                            <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                                <div className="px-6 py-4 border-b border-gray-200">
                                    <h3 className="text-lg font-semibold text-gray-900">Chi tiết theo ngành</h3>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Mã ngành
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Tên ngành
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Khoa
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Số tín chỉ
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Giá/tín chỉ
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Tổng học phí
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Mã CTĐT
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {reportData.data.map((item, index) => (
                                                <tr key={item.majorId} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                                                        {item.majorCode}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                        {item.majorName}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {item.facultyName}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                        {item.totalCredits}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                        {formatCurrency(item.creditPrice)}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-blue-600">
                                                        {formatCurrency(item.totalTuition)}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-500">
                                                        {item.curriculumCode}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </>
                    )}

                    {/* Empty State - No year selected */}
                    {!reportData && !error && !loading && selectedYear === '' && academicYears.length > 0 && (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
                            <Calendar className="h-12 w-12 text-blue-600 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-blue-800 mb-2">Vui lòng chọn năm học</h3>
                            <p className="text-blue-700">Chọn một năm học từ danh sách phía trên để xem báo cáo học phí.</p>
                        </div>
                    )}

                    {/* Empty State - No academic years */}
                    {!reportData && !error && !loading && academicYears.length === 0 && (
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
                            <Calendar className="h-12 w-12 text-yellow-600 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-yellow-800 mb-2">Chưa có dữ liệu năm học</h3>
                            <p className="text-yellow-700">Hệ thống chưa có dữ liệu chương trình đào tạo nào.</p>
                        </div>
                    )}

                    {/* Empty State - No data for selected year */}
                    {!reportData && !error && !loading && selectedYear !== '' && (
                        <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
                            <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-gray-800 mb-2">Không có dữ liệu cho năm học này</h3>
                            <p className="text-gray-600">
                                Năm học {selectedYear} không có dữ liệu chương trình đào tạo hoặc không tìm thấy đơn vị học phí phù hợp.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

