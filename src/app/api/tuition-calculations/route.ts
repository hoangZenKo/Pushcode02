import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/tuition-calculations - Lấy danh sách các tính toán đã lưu
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const curriculumId = searchParams.get('curriculumId');

        const where: any = {};
        if (curriculumId) where.curriculumId = curriculumId;

        const calculations = await prisma.tuitionCalculation.findMany({
            where,
            include: {
                curriculum: {
                    include: {
                        major: {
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
                        }
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        return NextResponse.json(calculations);
    } catch (error) {
        console.error('Error fetching tuition calculations:', error);
        return NextResponse.json(
            { error: 'Failed to fetch tuition calculations' },
            { status: 500 }
        );
    }
}

// POST /api/tuition-calculations - Lưu kết quả tính học phí
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const {
            curriculumId,
            totalCredits,
            creditPrice,
            totalTuition,
            currency = 'VND',
            note
        } = body;

        // Validate required fields
        if (!curriculumId || !totalCredits || !creditPrice || totalTuition === undefined) {
            return NextResponse.json(
                { error: 'Missing required fields: curriculumId, totalCredits, creditPrice, totalTuition' },
                { status: 400 }
            );
        }

        // Verify curriculum exists
        const curriculum = await prisma.curriculum.findUnique({
            where: { id: curriculumId }
        });

        if (!curriculum) {
            return NextResponse.json(
                { error: 'Curriculum not found' },
                { status: 404 }
            );
        }

        // Debug: Check if prisma.tuitionCalculation exists
        if (!prisma.tuitionCalculation) {
            console.error('prisma.tuitionCalculation is undefined');
            return NextResponse.json(
                { error: 'Prisma model not found. Please restart the server.' },
                { status: 500 }
            );
        }

        // Create tuition calculation
        const calculation = await prisma.tuitionCalculation.create({
            data: {
                curriculumId,
                totalCredits: parseInt(totalCredits.toString()),
                creditPrice: parseFloat(creditPrice.toString()),
                totalTuition: parseFloat(totalTuition.toString()),
                currency,
                note: note || null
            },
            include: {
                curriculum: {
                    include: {
                        major: {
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
                        }
                    }
                }
            }
        });

        return NextResponse.json(calculation, { status: 201 });
    } catch (error: any) {
        console.error('Error saving tuition calculation:', error);
        const errorMessage = error?.message || 'Failed to save tuition calculation';
        return NextResponse.json(
            { error: errorMessage },
            { status: 500 }
        );
    }
}

