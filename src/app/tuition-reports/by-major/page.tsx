'use client'

import { useState, useEffect } from 'react'
import { BookOpen, DollarSign, TrendingUp, TrendingDown, Minus, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import Navigation from '@/components/Navigation'

interface Major {
    id: string
    code: string
    name: string
    faculty: {
        name: string
        school: {
            name: string
            university: {
                name: string
            }
        }
    }
}

interface ReportItem {
    academicYear: string
    yearStart: number
    curriculumId: string | null
    curriculumCode: string | null
    curriculumName: string | null
    totalCredits: number | null
    creditPrice: number | null
    totalTuition: number | null
    yearChange: number | null
    tuitionUnit: {
        code: string
        name: string
        amount: number
        effectiveDate: string | null
        expirationDate: string | null
    } | null
    error?: string
}

interface ReportResponse {
    major: Major
    data: ReportItem[]
    summary: {
        yearsAnalyzed: number
        minTuition: number | null
        maxTuition: number | null
        averageTuition: number | null
    }
}

export default function TuitionReportByMajorPage() {
    const [majors, setMajors] = useState<Major[]>([])
    const [selectedMajorId, setSelectedMajorId] = useState<string>('')
    const [reportData, setReportData] = useState<ReportResponse | null>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        fetchMajors()
    }, [])

    const fetchMajors = async () => {
        try {
            const response = await fetch('/api/majors')
            if (!response.ok) throw new Error('Failed to fetch majors')
            const data = await response.json()
            setMajors(data)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred')
        }
    }

    useEffect(() => {
        if (selectedMajorId) {
            fetchReport()
        } else {
            setReportData(null)
        }
    }, [selectedMajorId])

    const fetchReport = async () => {
        if (!selectedMajorId) return

        setLoading(true)
        setError(null)

        try {
            const response = await fetch(`/api/tuition-reports/by-major?majorId=${selectedMajorId}&years=5`)
            if (!response.ok) {
                const errorData = await response.json()
                throw new Error(errorData.error || 'Failed to fetch report')
            }
            const data = await response.json()
            setReportData(data)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred')
        } finally {
            setLoading(false)
        }
    }

    const formatCurrency = (amount: number | null) => {
        if (amount === null) return 'N/A'
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
            minimumFractionDigits: 0
        }).format(amount)
    }

    const formatPercentage = (value: number | null) => {
        if (value === null) return 'N/A'
        const sign = value > 0 ? '+' : ''
        return `${sign}${value.toFixed(2)}%`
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
                            <BookOpen className="h-8 w-8 text-blue-600" />
                            <h1 className="text-3xl font-bold text-gray-900">Báo Cáo Học Phí Theo Ngành</h1>
                        </div>
                        <p className="text-gray-600">
                            Hiển thị xu hướng học phí tối thiểu của một ngành trong 5 năm gần đây
                        </p>
                    </div>

                    {/* Major Selector */}
                    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 mb-6">
                        <label htmlFor="major" className="block text-sm font-medium text-gray-700 mb-2">
                            Chọn ngành
                        </label>
                        <select
                            id="major"
                            value={selectedMajorId}
                            onChange={(e) => setSelectedMajorId(e.target.value)}
                            className="w-full md:w-auto px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            disabled={loading}
                        >
                            <option value="">-- Chọn ngành --</option>
                            {majors.map(major => (
                                <option key={major.id} value={major.id}>
                                    {major.code} - {major.name}
                                </option>
                            ))}
                        </select>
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
                            {/* Major Info */}
                            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 mb-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">Thông tin ngành</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <span className="font-medium text-gray-700">Mã ngành:</span>{' '}
                                        <span className="text-gray-900 font-mono">{reportData.major.code}</span>
                                    </div>
                                    <div>
                                        <span className="font-medium text-gray-700">Tên ngành:</span>{' '}
                                        <span className="text-gray-900">{reportData.major.name}</span>
                                    </div>
                                    <div>
                                        <span className="font-medium text-gray-700">Khoa:</span>{' '}
                                        <span className="text-gray-900">{reportData.major.faculty.name}</span>
                                    </div>
                                    <div>
                                        <span className="font-medium text-gray-700">Trường:</span>{' '}
                                        <span className="text-gray-900">{reportData.major.faculty.school.name}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Summary Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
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

                            {/* Data Table */}
                            <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                                <div className="px-6 py-4 border-b border-gray-200">
                                    <h3 className="text-lg font-semibold text-gray-900">Chi tiết theo năm học</h3>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Năm học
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
                                                    % Thay đổi
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Mã CTĐT
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {reportData.data.map((item, index) => (
                                                <tr key={item.academicYear} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                        {item.academicYear}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                        {item.totalCredits || 'N/A'}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                        {formatCurrency(item.creditPrice)}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-blue-600">
                                                        {formatCurrency(item.totalTuition)}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                        {item.yearChange !== null ? (
                                                            <div className={`flex items-center gap-1 ${
                                                                item.yearChange > 0 ? 'text-red-600' : 
                                                                item.yearChange < 0 ? 'text-green-600' : 
                                                                'text-gray-600'
                                                            }`}>
                                                                {item.yearChange > 0 && <ArrowUpRight className="h-4 w-4" />}
                                                                {item.yearChange < 0 && <ArrowDownRight className="h-4 w-4" />}
                                                                {item.yearChange === 0 && <Minus className="h-4 w-4" />}
                                                                <span>{formatPercentage(item.yearChange)}</span>
                                                            </div>
                                                        ) : (
                                                            <span className="text-gray-400">-</span>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-500">
                                                        {item.curriculumCode || 'N/A'}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {/* No Data Message */}
                            {reportData.data.filter(item => item.totalTuition !== null).length === 0 && (
                                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
                                    <BookOpen className="h-12 w-12 text-yellow-600 mx-auto mb-4" />
                                    <h3 className="text-lg font-medium text-yellow-800 mb-2">Không có dữ liệu</h3>
                                    <p className="text-yellow-700">
                                        Ngành này chưa có dữ liệu chương trình đào tạo trong 5 năm gần đây.
                                    </p>
                                </div>
                            )}
                        </>
                    )}

                    {/* Empty State */}
                    {!reportData && !error && !loading && selectedMajorId === '' && (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
                            <BookOpen className="h-12 w-12 text-blue-600 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-blue-800 mb-2">Chọn ngành để xem báo cáo</h3>
                            <p className="text-blue-700">Vui lòng chọn một ngành từ danh sách phía trên.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

