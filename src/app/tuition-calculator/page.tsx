'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Calculator, DollarSign, BookOpen, AlertCircle, CheckCircle, Save, Loader2, FileText } from 'lucide-react'
import Navigation from '@/components/Navigation'

interface Curriculum {
    id: string
    name: string
    code: string
    totalCredits: number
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

export default function TuitionCalculatorPage() {
    const router = useRouter()
    const [curricula, setCurricula] = useState<Curriculum[]>([])
    const [selectedCurriculumId, setSelectedCurriculumId] = useState<string>('')
    const [creditPrice, setCreditPrice] = useState<string>('')
    const [note, setNote] = useState<string>('')
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [saveSuccess, setSaveSuccess] = useState(false)

    useEffect(() => {
        fetchCurricula()
    }, [])

    const fetchCurricula = async () => {
        try {
            setLoading(true)
            const response = await fetch('/api/curricula')
            if (!response.ok) {
                throw new Error('Failed to fetch curricula')
            }
            const data = await response.json()
            setCurricula(data)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred')
        } finally {
            setLoading(false)
        }
    }

    const selectedCurriculum = curricula.find(c => c.id === selectedCurriculumId)

    const calculateTotalTuition = () => {
        if (!selectedCurriculum || !creditPrice) return 0
        const price = parseFloat(creditPrice)
        if (isNaN(price) || price <= 0) return 0
        return selectedCurriculum.totalCredits * price
    }

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(amount)
    }

    const totalTuition = calculateTotalTuition()

    const handleSave = async () => {
        if (!selectedCurriculum || !creditPrice || totalTuition === 0) {
            setError('Vui lòng nhập đầy đủ thông tin và tính toán trước khi lưu')
            return
        }

        setSaving(true)
        setError(null)
        setSaveSuccess(false)

        try {
            const response = await fetch('/api/tuition-calculations', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    curriculumId: selectedCurriculum.id,
                    totalCredits: selectedCurriculum.totalCredits,
                    creditPrice: parseFloat(creditPrice),
                    totalTuition: totalTuition,
                    currency: 'VND',
                    note: note || null
                })
            })

            if (!response.ok) {
                const errorData = await response.json()
                throw new Error(errorData.error || 'Failed to save calculation')
            }

            setSaveSuccess(true)
            setTimeout(() => {
                setSaveSuccess(false)
            }, 3000)

            // Optional: Redirect to saved reports page
            // router.push('/tuition-reports/saved')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred while saving')
        } finally {
            setSaving(false)
        }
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

    if (error) {
        return (
            <div className="flex h-screen">
                <Navigation />
                <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="bg-red-50 border border-red-200 rounded-md p-4">
                        <div className="flex">
                            <div className="ml-3">
                                <h3 className="text-sm font-medium text-red-800">Lỗi</h3>
                                <div className="mt-2 text-sm text-red-700">
                                    <p>{error}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="flex h-screen">
            <Navigation />
            <div className="flex-1 overflow-y-auto">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Header */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-3">
                                <Calculator className="h-8 w-8 text-blue-600" />
                                <h1 className="text-3xl font-bold text-gray-900">Tính Học Phí</h1>
                            </div>
                            <Link
                                href="/tuition-reports/saved"
                                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg flex items-center gap-2 transition-colors"
                            >
                                <FileText className="h-5 w-5" />
                                Xem báo cáo đã lưu
                            </Link>
                        </div>
                        <p className="text-gray-600">
                            Tính tổng học phí dựa trên chương trình đào tạo và số tiền mỗi tín chỉ
                        </p>
                    </div>

                    {/* Calculator Form */}
                    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 mb-6">
                        <form className="space-y-6">
                            {/* Select Curriculum */}
                            <div>
                                <label htmlFor="curriculum" className="block text-sm font-medium text-gray-700 mb-2">
                                    <div className="flex items-center gap-2">
                                        <BookOpen className="h-4 w-4" />
                                        Chương trình đào tạo *
                                    </div>
                                </label>
                                <select
                                    id="curriculum"
                                    value={selectedCurriculumId}
                                    onChange={(e) => setSelectedCurriculumId(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    required
                                >
                                    <option value="">-- Chọn chương trình đào tạo --</option>
                                    {curricula.map((curriculum) => (
                                        <option key={curriculum.id} value={curriculum.id}>
                                            {curriculum.name} ({curriculum.code}) - {curriculum.academicYear}
                                        </option>
                                    ))}
                                </select>
                                {selectedCurriculum && (
                                    <div className="mt-3 p-4 bg-blue-50 rounded-lg">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                                            <div>
                                                <span className="font-medium text-gray-700">Mã CTĐT:</span>{' '}
                                                <span className="text-gray-900">{selectedCurriculum.code}</span>
                                            </div>
                                            <div>
                                                <span className="font-medium text-gray-700">Phiên bản:</span>{' '}
                                                <span className="text-gray-900">{selectedCurriculum.version}</span>
                                            </div>
                                            <div>
                                                <span className="font-medium text-gray-700">Ngành:</span>{' '}
                                                <span className="text-gray-900">{selectedCurriculum.major.name}</span>
                                            </div>
                                            <div>
                                                <span className="font-medium text-gray-700">Khoa:</span>{' '}
                                                <span className="text-gray-900">{selectedCurriculum.major.faculty.name}</span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Credit Price Input */}
                            <div>
                                <label htmlFor="creditPrice" className="block text-sm font-medium text-gray-700 mb-2">
                                    <div className="flex items-center gap-2">
                                        <DollarSign className="h-4 w-4" />
                                        Số tiền mỗi tín chỉ (VND) *
                                    </div>
                                </label>
                                <input
                                    type="number"
                                    id="creditPrice"
                                    value={creditPrice}
                                    onChange={(e) => setCreditPrice(e.target.value)}
                                    placeholder="VD: 500000"
                                    min="0"
                                    step="1000"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    required
                                />
                                <p className="mt-1 text-sm text-gray-500">
                                    Nhập số tiền học phí cho mỗi tín chỉ
                                </p>
                            </div>

                            {/* Display Total Credits */}
                            {selectedCurriculum && (
                                <div className="bg-gray-50 rounded-lg p-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <div className="text-sm text-gray-600 mb-1">Tổng số tín chỉ</div>
                                            <div className="text-2xl font-bold text-gray-900">
                                                {selectedCurriculum.totalCredits} tín chỉ
                                            </div>
                                        </div>
                                        <BookOpen className="h-12 w-12 text-blue-600 opacity-50" />
                                    </div>
                                </div>
                            )}
                        </form>
                    </div>

                    {/* Error Message for Save */}
                    {error && (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                            <div className="flex items-start gap-3">
                                <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
                                <div>
                                    <h3 className="text-sm font-medium text-red-800 mb-1">Lỗi khi lưu</h3>
                                    <p className="text-sm text-red-700">{error}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Result */}
                    {selectedCurriculum && creditPrice && !isNaN(parseFloat(creditPrice)) && parseFloat(creditPrice) > 0 && (
                        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200 shadow-lg p-6">
                            <div className="flex items-start justify-between mb-4">
                                <div>
                                    <h2 className="text-xl font-semibold text-gray-900 mb-2">Kết quả tính học phí</h2>
                                    <div className="flex items-center gap-2 text-sm text-gray-600">
                                        <CheckCircle className="h-4 w-4 text-green-600" />
                                        <span>Thông tin đã được tính toán</span>
                                    </div>
                                </div>
                                <Calculator className="h-8 w-8 text-blue-600" />
                            </div>

                            <div className="space-y-4">
                                {/* Calculation Breakdown */}
                                <div className="bg-white rounded-lg p-4 border border-gray-200">
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between items-center">
                                            <span className="text-gray-600">Tổng số tín chỉ:</span>
                                            <span className="font-medium text-gray-900">{selectedCurriculum.totalCredits} tín chỉ</span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-gray-600">Số tiền mỗi tín chỉ:</span>
                                            <span className="font-medium text-gray-900">{formatCurrency(parseFloat(creditPrice))}</span>
                                        </div>
                                        <div className="border-t border-gray-200 pt-2 mt-2">
                                            <div className="flex justify-between items-center">
                                                <span className="text-lg font-semibold text-gray-900">Tổng học phí:</span>
                                                <span className="text-2xl font-bold text-blue-600">
                                                    {formatCurrency(totalTuition)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Calculation Formula */}
                                <div className="bg-white rounded-lg p-4 border border-gray-200">
                                    <div className="text-xs text-gray-500 font-mono">
                                        <div className="mb-1">Công thức tính:</div>
                                        <div className="text-gray-700">
                                            {selectedCurriculum.totalCredits} tín chỉ × {formatCurrency(parseFloat(creditPrice))} = {formatCurrency(totalTuition)}
                                        </div>
                                    </div>
                                </div>

                                {/* Note Input */}
                                <div className="bg-white rounded-lg p-4 border border-gray-200">
                                    <label htmlFor="note" className="block text-sm font-medium text-gray-700 mb-2">
                                        Ghi chú (tùy chọn)
                                    </label>
                                    <textarea
                                        id="note"
                                        value={note}
                                        onChange={(e) => setNote(e.target.value)}
                                        placeholder="Nhập ghi chú cho báo cáo này..."
                                        rows={3}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    />
                                </div>

                                {/* Save Button */}
                                <div className="flex items-center justify-between pt-4">
                                    <button
                                        onClick={handleSave}
                                        disabled={saving || totalTuition === 0}
                                        className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                                    >
                                        {saving ? (
                                            <>
                                                <Loader2 className="h-5 w-5 animate-spin" />
                                                Đang lưu...
                                            </>
                                        ) : (
                                            <>
                                                <Save className="h-5 w-5" />
                                                Lưu báo cáo
                                            </>
                                        )}
                                    </button>
                                    {saveSuccess && (
                                        <div className="flex items-center gap-2 text-green-600 text-sm">
                                            <CheckCircle className="h-5 w-5" />
                                            <span>Đã lưu thành công!</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Empty State */}
                    
                </div>  
            </div>
        </div>
    )
}

