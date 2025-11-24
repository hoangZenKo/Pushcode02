'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Save, BookOpen, DollarSign, Trash2, Eye, Calendar, TrendingUp, Calculator } from 'lucide-react'
import Navigation from '@/components/Navigation'

interface TuitionCalculation {
    id: string
    curriculumId: string
    totalCredits: number
    creditPrice: number
    totalTuition: number
    currency: string
    note?: string
    createdAt: string
    curriculum: {
        id: string
        name: string
        code: string
        academicYear: string
        version: string
        major: {
            name: string
            code: string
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
    }
}

export default function SavedTuitionReportsPage() {
    const [calculations, setCalculations] = useState<TuitionCalculation[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        fetchCalculations()
    }, [])

    const fetchCalculations = async () => {
        try {
            setLoading(true)
            const response = await fetch('/api/tuition-calculations')
            if (!response.ok) {
                throw new Error('Failed to fetch calculations')
            }
            const data = await response.json()
            setCalculations(data)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred')
        } finally {
            setLoading(false)
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Bạn có chắc chắn muốn xóa báo cáo này?')) {
            return
        }

        try {
            const response = await fetch(`/api/tuition-calculations/${id}`, {
                method: 'DELETE'
            })

            if (!response.ok) {
                throw new Error('Failed to delete calculation')
            }

            // Refresh list
            fetchCalculations()
        } catch (err) {
            alert(err instanceof Error ? err.message : 'Failed to delete')
        }
    }

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
            minimumFractionDigits: 0
        }).format(amount)
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('vi-VN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    if (loading) {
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
                        <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-3">
                                <Save className="h-8 w-8 text-blue-600" />
                                <h1 className="text-3xl font-bold text-gray-900">Báo Cáo Đã Lưu</h1>
                            </div>
                            <Link
                                href="/tuition-calculator"
                                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2 transition-colors"
                            >
                                <Calculator className="h-5 w-5" />
                                Tính học phí mới
                            </Link>
                        </div>
                        <p className="text-gray-600">
                            Xem lại các kết quả tính học phí đã được lưu trước đó
                        </p>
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

                    {/* Statistics */}
                    {calculations.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                            <div className="bg-blue-50 rounded-lg border border-blue-200 p-6">
                                <div className="flex items-center gap-3 mb-2">
                                    <Save className="h-6 w-6 text-blue-600" />
                                    <div className="text-sm text-blue-600 font-medium">Tổng số báo cáo</div>
                                </div>
                                <div className="text-2xl font-bold text-blue-900">
                                    {calculations.length}
                                </div>
                            </div>

                            <div className="bg-green-50 rounded-lg border border-green-200 p-6">
                                <div className="flex items-center gap-3 mb-2">
                                    <TrendingUp className="h-6 w-6 text-green-600" />
                                    <div className="text-sm text-green-600 font-medium">Tổng học phí trung bình</div>
                                </div>
                                <div className="text-2xl font-bold text-green-900">
                                    {formatCurrency(
                                        calculations.reduce((sum, calc) => sum + Number(calc.totalTuition), 0) / calculations.length
                                    )}
                                </div>
                            </div>

                            <div className="bg-purple-50 rounded-lg border border-purple-200 p-6">
                                <div className="flex items-center gap-3 mb-2">
                                    <BookOpen className="h-6 w-6 text-purple-600" />
                                    <div className="text-sm text-purple-600 font-medium">Số CTĐT khác nhau</div>
                                </div>
                                <div className="text-2xl font-bold text-purple-900">
                                    {new Set(calculations.map(c => c.curriculumId)).size}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Calculations List */}
                    {calculations.length === 0 ? (
                        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-12 text-center">
                            <Save className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 mb-2">Chưa có báo cáo nào được lưu</h3>
                            <p className="text-gray-600 mb-6">
                                Hãy tính học phí và lưu lại để xem sau.
                            </p>
                            <Link
                                href="/tuition-calculator"
                                className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                            >
                                <Calculator className="h-5 w-5" />
                                Tính học phí ngay
                            </Link>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {calculations.map((calculation) => (
                                <div
                                    key={calculation.id}
                                    className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow p-6"
                                >
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <h3 className="text-xl font-semibold text-gray-900">
                                                    {calculation.curriculum.name}
                                                </h3>
                                                <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded">
                                                    {calculation.curriculum.code}
                                                </span>
                                            </div>
                                            <div className="text-sm text-gray-600 space-y-1">
                                                <p>
                                                    <span className="font-medium">Ngành:</span> {calculation.curriculum.major.name} ({calculation.curriculum.major.code})
                                                </p>
                                                <p>
                                                    <span className="font-medium">Khoa:</span> {calculation.curriculum.major.faculty.name}
                                                </p>
                                                <p>
                                                    <span className="font-medium">Năm học:</span> {calculation.curriculum.academicYear}
                                                </p>
                                                <p className="flex items-center gap-1">
                                                    <Calendar className="h-4 w-4" />
                                                    <span>Lưu vào: {formatDate(calculation.createdAt)}</span>
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => handleDelete(calculation.id)}
                                                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                title="Xóa báo cáo"
                                            >
                                                <Trash2 className="h-5 w-5" />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Calculation Details */}
                                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <div className="text-sm text-gray-600 mb-1">Tổng số tín chỉ</div>
                                            <div className="text-xl font-bold text-gray-900">
                                                {calculation.totalCredits}
                                            </div>
                                        </div>
                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <div className="text-sm text-gray-600 mb-1">Giá mỗi tín chỉ</div>
                                            <div className="text-xl font-bold text-gray-900">
                                                {formatCurrency(calculation.creditPrice)}
                                            </div>
                                        </div>
                                        <div className="bg-blue-50 rounded-lg p-4">
                                            <div className="text-sm text-blue-600 mb-1">Tổng học phí</div>
                                            <div className="text-xl font-bold text-blue-900">
                                                {formatCurrency(calculation.totalTuition)}
                                            </div>
                                        </div>
                                        <div className="bg-green-50 rounded-lg p-4">
                                            <div className="text-sm text-green-600 mb-1">Đơn vị</div>
                                            <div className="text-xl font-bold text-green-900">
                                                {calculation.currency}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Note */}
                                    {calculation.note && (
                                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                                            <div className="text-sm font-medium text-yellow-800 mb-1">Ghi chú:</div>
                                            <div className="text-sm text-yellow-700 whitespace-pre-wrap">{calculation.note}</div>
                                        </div>
                                    )}

                                    {/* Actions */}
                                    <div className="mt-4 flex items-center gap-2">
                                        <Link
                                            href={`/curricula/${calculation.curriculumId}`}
                                            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
                                        >
                                            <Eye className="h-4 w-4" />
                                            Xem CTĐT
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

