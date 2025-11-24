'use client'

import Navigation from '@/components/Navigation'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Users, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

interface Faculty {
    id: string
    name: string
    school: {
        name: string
        university: {
            name: string
        }
    }
}

interface Lecturer {
    id: string
    title: string | null
    firstName: string
    lastName: string
    email: string | null
    phone: string | null
    office: string | null
    biography: string | null
    specialization: string | null
    position: string | null
    joinDate: string | null
    status: string
    imageUrl: string | null
    facultyId: string
}

export default function EditLecturerPage({ params }: { params: { id: string } }) {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [faculties, setFaculties] = useState<Faculty[]>([])
    const [formData, setFormData] = useState<Lecturer>({
        id: '',
        title: '',
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        office: '',
        biography: '',
        specialization: '',
        position: '',
        joinDate: '',
        status: 'Active',
        imageUrl: '',
        facultyId: ''
    })
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true)
            try {
                // Fetch lecturer data
                const lecturerResponse = await fetch(`/api/lecturers/${params.id}`)
                if (lecturerResponse.ok) {
                    const lecturerData = await lecturerResponse.json()
                    setFormData({
                        ...lecturerData,
                        joinDate: lecturerData.joinDate ? new Date(lecturerData.joinDate).toISOString().split('T')[0] : ''
                    })
                } else {
                    console.error('Failed to fetch lecturer')
                }

                // Fetch faculties
                const facultiesResponse = await fetch('/api/faculties')
                if (facultiesResponse.ok) {
                    const facultiesData = await facultiesResponse.json()
                    setFaculties(facultiesData)
                } else {
                    console.error('Failed to fetch faculties')
                }
            } catch (error) {
                console.error('Error fetching data:', error)
            } finally {
                setIsLoading(false)
            }
        }

        fetchData()
    }, [params.id])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!formData.facultyId) {
            alert('Please select a faculty')
            return
        }

        setLoading(true)

        try {
            const response = await fetch(`/api/lecturers/${params.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            })

            if (response.ok) {
                router.push('/lecturers')
                router.refresh()
            } else {
                const errorData = await response.json().catch(() => ({ error: 'Failed to update lecturer' }))
                console.error('API Error:', errorData)
                alert(errorData.error || 'Failed to update lecturer')
            }
        } catch (error) {
            console.error('Error updating lecturer:', error)
            alert('An error occurred while updating the lecturer. Please check the console for details and try again.')
        } finally {
            setLoading(false)
        }
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        })
    }

    if (isLoading) {
        return (
            <div className="flex h-screen">
                <Navigation />
                <main className="flex-1 lg:ml-0 p-8">
                    <div className="flex justify-center items-center h-full">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                    </div>
                </main>
            </div>
        )
    }

    return (
        <div className="flex h-screen">
            <Navigation />

            <main className="flex-1 lg:ml-0 overflow-auto">
                <div className="p-8">
                    {/* Header */}
                    <div className="flex items-center mb-8">
                        <Link
                            href="/lecturers"
                            className="p-2 text-gray-400 hover:text-gray-600 transition-colors mr-4"
                        >
                            <ArrowLeft className="h-5 w-5" />
                        </Link>
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">Edit Lecturer</h1>
                            <p className="mt-2 text-gray-600">
                                Update lecturer information
                            </p>
                        </div>
                    </div>

                    {/* Form */}
                    <div className="max-w-2xl">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                                <div className="flex items-center mb-6">
                                    <div className="p-3 bg-blue-100 rounded-lg">
                                        <Users className="h-6 w-6 text-blue-600" />
                                    </div>
                                    <h2 className="text-xl font-semibold text-gray-900 ml-3">Lecturer Information</h2>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="md:col-span-2">
                                        <label htmlFor="facultyId" className="block text-sm font-medium text-gray-700 mb-2">
                                            Faculty *
                                        </label>
                                        <select
                                            id="facultyId"
                                            name="facultyId"
                                            required
                                            value={formData.facultyId}
                                            onChange={handleChange}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        >
                                            <option value="">Select a faculty</option>
                                            {faculties.map((faculty) => (
                                                <option key={faculty.id} value={faculty.id}>
                                                    {faculty.name} - {faculty.school.name} - {faculty.school.university.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                                            Title
                                        </label>
                                        <select
                                            id="title"
                                            name="title"
                                            value={formData.title || ''}
                                            onChange={handleChange}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        >
                                            <option value="">Select title</option>
                                            <option value="Dr.">Dr.</option>
                                            <option value="Prof.">Prof.</option>
                                            <option value="Assoc. Prof.">Assoc. Prof.</option>
                                            <option value="Mr.">Mr.</option>
                                            <option value="Mrs.">Mrs.</option>
                                            <option value="Ms.">Ms.</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-2">
                                            First Name *
                                        </label>
                                        <input
                                            type="text"
                                            id="firstName"
                                            name="firstName"
                                            required
                                            value={formData.firstName}
                                            onChange={handleChange}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            placeholder="Enter first name"
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-2">
                                            Last Name *
                                        </label>
                                        <input
                                            type="text"
                                            id="lastName"
                                            name="lastName"
                                            required
                                            value={formData.lastName}
                                            onChange={handleChange}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            placeholder="Enter last name"
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                                            Email
                                        </label>
                                        <input
                                            type="email"
                                            id="email"
                                            name="email"
                                            value={formData.email || ''}
                                            onChange={handleChange}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            placeholder="Enter email address"
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                                            Phone
                                        </label>
                                        <input
                                            type="tel"
                                            id="phone"
                                            name="phone"
                                            value={formData.phone || ''}
                                            onChange={handleChange}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            placeholder="Enter phone number"
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="office" className="block text-sm font-medium text-gray-700 mb-2">
                                            Office
                                        </label>
                                        <input
                                            type="text"
                                            id="office"
                                            name="office"
                                            value={formData.office || ''}
                                            onChange={handleChange}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            placeholder="Enter office location"
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="specialization" className="block text-sm font-medium text-gray-700 mb-2">
                                            Specialization
                                        </label>
                                        <input
                                            type="text"
                                            id="specialization"
                                            name="specialization"
                                            value={formData.specialization || ''}
                                            onChange={handleChange}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            placeholder="Enter specialization"
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="position" className="block text-sm font-medium text-gray-700 mb-2">
                                            Position (Chức vụ)
                                        </label>
                                        <select
                                            id="position"
                                            name="position"
                                            value={formData.position || ''}
                                            onChange={handleChange}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        >
                                            <option value="">Select position</option>
                                            <option value="Giảng viên">Giảng viên</option>
                                            <option value="Trưởng khoa">Trưởng khoa</option>
                                            <option value="Phó khoa">Phó khoa</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label htmlFor="joinDate" className="block text-sm font-medium text-gray-700 mb-2">
                                            Join Date
                                        </label>
                                        <input
                                            type="date"
                                            id="joinDate"
                                            name="joinDate"
                                            value={formData.joinDate || ''}
                                            onChange={handleChange}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
                                            Status
                                        </label>
                                        <select
                                            id="status"
                                            name="status"
                                            value={formData.status}
                                            onChange={handleChange}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        >
                                            <option value="Active">Active</option>
                                            <option value="On Leave">On Leave</option>
                                            <option value="Retired">Retired</option>
                                            <option value="Visiting">Visiting</option>
                                        </select>
                                    </div>

                                    <div className="md:col-span-2">
                                        <label htmlFor="biography" className="block text-sm font-medium text-gray-700 mb-2">
                                            Biography
                                        </label>
                                        <textarea
                                            id="biography"
                                            name="biography"
                                            rows={4}
                                            value={formData.biography || ''}
                                            onChange={handleChange}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            placeholder="Enter lecturer biography"
                                        />
                                    </div>

                                    <div className="md:col-span-2">
                                        <label htmlFor="imageUrl" className="block text-sm font-medium text-gray-700 mb-2">
                                            Image URL
                                        </label>
                                        <input
                                            type="text"
                                            id="imageUrl"
                                            name="imageUrl"
                                            value={formData.imageUrl || ''}
                                            onChange={handleChange}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            placeholder="Enter image URL"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Form Actions */}
                            <div className="flex justify-end space-x-4">
                                <Link
                                    href="/lecturers"
                                    className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    Cancel
                                </Link>
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </main>
        </div>
    )
}


















