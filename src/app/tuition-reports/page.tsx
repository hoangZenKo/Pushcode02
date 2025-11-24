'use client'

import Link from 'next/link'
import { Calendar, BookOpen, BarChart3, ArrowRight, Save } from 'lucide-react'
import Navigation from '@/components/Navigation'

export default function TuitionReportsPage() {
    return (
        <div className="flex h-screen">
            <Navigation />
            <div className="flex-1 overflow-y-auto">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Header */}
                    <div className="mb-8">
                        <div className="flex items-center gap-3 mb-2">
                            <BarChart3 className="h-8 w-8 text-blue-600" />
                            <h1 className="text-3xl font-bold text-gray-900">Báo Cáo Học Phí</h1>
                        </div>
                        <p className="text-gray-600">
                            Xem các báo cáo về học phí tối thiểu theo năm học hoặc theo ngành
                        </p>
                    </div>

                    {/* Report Options */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Report by Year */}
                        <Link
                            href="/tuition-reports/by-year"
                            className="group bg-white rounded-lg border border-gray-200 shadow-sm p-8 hover:shadow-lg transition-all hover:border-blue-500"
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className="p-4 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition-colors">
                                    <Calendar className="h-8 w-8 text-blue-600" />
                                </div>
                                <ArrowRight className="h-6 w-6 text-gray-400 group-hover:text-blue-600 transition-colors" />
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">
                                Báo Cáo Theo Năm Học
                            </h3>
                            <p className="text-gray-600 mb-4">
                                Hiển thị học phí tối thiểu của tất cả các ngành trong một năm học cụ thể.
                            </p>
                            <div className="flex items-center text-blue-600 font-medium group-hover:text-blue-700">
                                Xem báo cáo
                                <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                            </div>
                        </Link>

                        {/* Report by Major */}
                        <Link
                            href="/tuition-reports/by-major"
                            className="group bg-white rounded-lg border border-gray-200 shadow-sm p-8 hover:shadow-lg transition-all hover:border-green-500"
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className="p-4 bg-green-100 rounded-lg group-hover:bg-green-200 transition-colors">
                                    <BookOpen className="h-8 w-8 text-green-600" />
                                </div>
                                <ArrowRight className="h-6 w-6 text-gray-400 group-hover:text-green-600 transition-colors" />
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">
                                Báo Cáo Theo Ngành
                            </h3>
                            <p className="text-gray-600 mb-4">
                                Hiển thị xu hướng học phí tối thiểu của một ngành trong 5 năm gần đây.
                            </p>
                            <div className="flex items-center text-green-600 font-medium group-hover:text-green-700">
                                Xem báo cáo
                                <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                            </div>
                        </Link>

                        {/* Saved Reports */}
                        <Link
                            href="/tuition-reports/saved"
                            className="group bg-white rounded-lg border border-gray-200 shadow-sm p-8 hover:shadow-lg transition-all hover:border-purple-500"
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className="p-4 bg-purple-100 rounded-lg group-hover:bg-purple-200 transition-colors">
                                    <Save className="h-8 w-8 text-purple-600" />
                                </div>
                                <ArrowRight className="h-6 w-6 text-gray-400 group-hover:text-purple-600 transition-colors" />
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">
                                Báo Cáo Đã Lưu
                            </h3>
                            <p className="text-gray-600 mb-4">
                                Xem lại các kết quả tính học phí đã được lưu trước đó từ Tuition Calculator.
                            </p>
                            <div className="flex items-center text-purple-600 font-medium group-hover:text-purple-700">
                                Xem báo cáo đã lưu
                                <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                            </div>
                        </Link>
                    </div>

                    {/* Additional Info */}
                    
                </div>
            </div>
        </div>
    )
}

