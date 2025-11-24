import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/lecturers
export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const page = parseInt(searchParams.get('page') || '1')
        const pageSize = parseInt(searchParams.get('pageSize') || '5')

        // Calculate skip value for pagination
        const skip = (page - 1) * pageSize

        // Get total count for pagination
        const total = await prisma.lecturer.count()

        // Get paginated lecturers
        const lecturers = await prisma.lecturer.findMany({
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
            },
            orderBy: {
                createdAt: 'desc'
            },
            skip,
            take: pageSize
        })

        return NextResponse.json({
            lecturers,
            pagination: {
                total,
                pageSize,
                currentPage: page,
                totalPages: Math.ceil(total / pageSize)
            }
        })
    } catch (error) {
        console.error('Error fetching lecturers:', error)
        return NextResponse.json(
            { error: 'Failed to fetch lecturers' },
            { status: 500 }
        )
    }
}

// POST /api/lecturers
export async function POST(request: Request) {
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
        
        console.log('Received lecturer data:', JSON.stringify(body, null, 2))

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

        // Convert empty strings to null for optional fields
        const firstName = body.firstName.trim()
        const lastName = body.lastName.trim()
        const title = body.title && body.title.trim() ? body.title.trim() : null
        const fullName = `${title ? title + ' ' : ''}${firstName} ${lastName}`

        const cleanData = {
            title: title,
            firstName: firstName,
            lastName: lastName,
            fullName: fullName,
            email: body.email && body.email.trim() ? body.email.trim() : null,
            phone: body.phone && body.phone.trim() ? body.phone.trim() : null,
            office: body.office && body.office.trim() ? body.office.trim() : null,
            biography: body.biography && body.biography.trim() ? body.biography.trim() : null,
            specialization: body.specialization && body.specialization.trim() ? body.specialization.trim() : null,
            position: body.position && body.position.trim() ? body.position.trim() : null,
            joinDate: body.joinDate && body.joinDate.trim() ? new Date(body.joinDate) : null,
            status: body.status || 'Active',
            imageUrl: body.imageUrl && body.imageUrl.trim() ? body.imageUrl.trim() : null,
        }

        console.log('Cleaned data:', JSON.stringify(cleanData, null, 2))

        // Create the lecturer
        const lecturer = await prisma.lecturer.create({
            data: {
                ...cleanData,
                faculty: {
                    connect: {
                        id: body.facultyId
                    }
                }
            }
        })

        return NextResponse.json(lecturer, { status: 201 })
    } catch (error: any) {
        console.error('Error creating lecturer:', error)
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
            { error: error.message || 'Failed to create lecturer. Please check all required fields are filled.' },
            { status: 500 }
        )
    }
}
