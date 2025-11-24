import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/tuition-calculations/[id] - Lấy chi tiết một tính toán
export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const calculation = await prisma.tuitionCalculation.findUnique({
            where: { id: params.id },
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

        if (!calculation) {
            return NextResponse.json(
                { error: 'Tuition calculation not found' },
                { status: 404 }
            );
        }

        return NextResponse.json(calculation);
    } catch (error) {
        console.error('Error fetching tuition calculation:', error);
        return NextResponse.json(
            { error: 'Failed to fetch tuition calculation' },
            { status: 500 }
        );
    }
}

// DELETE /api/tuition-calculations/[id] - Xóa một tính toán đã lưu
export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const calculation = await prisma.tuitionCalculation.findUnique({
            where: { id: params.id }
        });

        if (!calculation) {
            return NextResponse.json(
                { error: 'Tuition calculation not found' },
                { status: 404 }
            );
        }

        await prisma.tuitionCalculation.delete({
            where: { id: params.id }
        });

        return NextResponse.json({ message: 'Tuition calculation deleted successfully' });
    } catch (error) {
        console.error('Error deleting tuition calculation:', error);
        return NextResponse.json(
            { error: 'Failed to delete tuition calculation' },
            { status: 500 }
        );
    }
}




