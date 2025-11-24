import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/tuition-reports/academic-years - Lấy danh sách các năm học có trong hệ thống
export async function GET(request: NextRequest) {
    try {
        const curricula = await prisma.curriculum.findMany({
            select: {
                academicYear: true
            },
            distinct: ['academicYear'],
            orderBy: {
                academicYear: 'desc'
            }
        });

        const academicYears = curricula.map(c => c.academicYear).filter(Boolean);

        return NextResponse.json({
            academicYears,
            count: academicYears.length
        });
    } catch (error) {
        console.error('Error fetching academic years:', error);
        return NextResponse.json(
            { error: 'Failed to fetch academic years' },
            { status: 500 }
        );
    }
}




