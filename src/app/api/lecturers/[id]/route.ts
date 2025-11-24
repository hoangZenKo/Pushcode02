import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/lecturers/[id]
export async function GET(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const lecturer = await prisma.lecturer.findUnique({
            where: {
                id: params.id
            },
            include: {
                faculty: {
                    include: {
                        school: {
                            include: {
                                university: true
                            }
                        }
                    }
                }
            }
        })

        if (!lecturer) {
            return NextResponse.json(
                { error: 'Lecturer not found' },
                { status: 404 }
            )
        }

        return NextResponse.json(lecturer)
    } catch (error) {
        console.error('Error fetching lecturer:', error)
        return NextResponse.json(
            { error: 'Failed to fetch lecturer' },
            { status: 500 }
        )
    }
}

// PUT /api/lecturers/[id]
export async function PUT(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        let body
        try {
            body = await request.json()
        } catch (parseError) {
            console.error('Error parsing request body:', parseError)
            return NextResponse.json(
                { error: 'Invalid JSON in request body' },
                { status: 400 }
            )
        }

        console.log('Received update data:', JSON.stringify(body, null, 2))

        // Validate required fields
        if (!body.firstName || !body.lastName) {
            return NextResponse.json(
                { error: 'First name and last name are required' },
                { status: 400 }
            )
        }

        if (!body.facultyId) {
            return NextResponse.json(
                { error: 'Faculty is required' },
                { status: 400 }
            )
        }

        // Check if lecturer exists
        const existingLecturer = await prisma.lecturer.findUnique({
            where: {
                id: params.id
            }
        })

        if (!existingLecturer) {
            return NextResponse.json(
                { error: 'Lecturer not found' },
                { status: 404 }
            )
        }

        // Convert empty strings to null for optional fields
        const cleanData = {
            title: body.title && body.title.trim() ? body.title.trim() : null,
            firstName: body.firstName.trim(),
            lastName: body.lastName.trim(),
            email: body.email && body.email.trim() ? body.email.trim() : null,
            phone: body.phone && body.phone.trim() ? body.phone.trim() : null,
            office: body.office && body.office.trim() ? body.office.trim() : null,
            biography: body.biography && body.biography.trim() ? body.biography.trim() : null,
            specialization: body.specialization && body.specialization.trim() ? body.specialization.trim() : null,
            position: body.position && body.position.trim() ? body.position.trim() : null,
            joinDate: body.joinDate ? new Date(body.joinDate) : null,
            status: body.status || 'Active',
            imageUrl: body.imageUrl && body.imageUrl.trim() ? body.imageUrl.trim() : null,
        }

        console.log('Cleaned update data:', JSON.stringify(cleanData, null, 2))

        // Update the lecturer
        const updatedLecturer = await prisma.lecturer.update({
            where: {
                id: params.id
            },
            data: {
                ...cleanData,
                fullName: `${cleanData.title ? cleanData.title + ' ' : ''}${cleanData.firstName} ${cleanData.lastName}`,
                facultyId: body.facultyId
            }
        })

        return NextResponse.json(updatedLecturer)
    } catch (error: any) {
        console.error('Error updating lecturer:', error)
        console.error('Error details:', {
            code: error.code,
            message: error.message,
            meta: error.meta
        })
        
        // Handle Prisma errors
        if (error.code === 'P2002') {
            const field = error.meta?.target?.[0] || 'field'
            return NextResponse.json(
                { error: `${field === 'email' ? 'Email' : 'Field'} already exists. Please use a different value.` },
                { status: 400 }
            )
        }
        
        if (error.code === 'P2003') {
            return NextResponse.json(
                { error: 'Invalid faculty selected. Please select a valid faculty.' },
                { status: 400 }
            )
        }
        
        return NextResponse.json(
            { error: error.message || 'Failed to update lecturer. Please check all required fields are filled.' },
            { status: 500 }
        )
    }
}

// DELETE /api/lecturers/[id]
export async function DELETE(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        // Check if lecturer exists
        const existingLecturer = await prisma.lecturer.findUnique({
            where: {
                id: params.id
            }
        })

        if (!existingLecturer) {
            return NextResponse.json(
                { error: 'Lecturer not found' },
                { status: 404 }
            )
        }

        // Delete the lecturer
        await prisma.lecturer.delete({
            where: {
                id: params.id
            }
        })

        return new NextResponse(null, { status: 204 })
    } catch (error) {
        console.error('Error deleting lecturer:', error)
        return NextResponse.json(
            { error: 'Failed to delete lecturer' },
            { status: 500 }
        )
    }
}


















