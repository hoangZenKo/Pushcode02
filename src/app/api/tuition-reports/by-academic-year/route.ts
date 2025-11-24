import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Helper function: Tìm TuitionUnit phù hợp với năm học
async function getActiveTuitionUnit(year: number) {
    const yearStart = new Date(year, 0, 1); // 1/1 của năm
    const yearEnd = new Date(year, 11, 31); // 31/12 của năm

    // Tìm TuitionUnit phù hợp với năm cụ thể
    const tuitionUnitsForYear = await prisma.tuitionUnit.findMany({
        where: {
            status: 'Active',
            unitType: 'Per Credit',
            OR: [
                {
                    effectiveDate: { lte: yearEnd },
                    expirationDate: { gte: yearStart }
                },
                {
                    effectiveDate: { lte: yearEnd },
                    expirationDate: null // Còn hiệu lực
                }
            ]
        },
        orderBy: {
            amount: 'asc' // Sắp xếp theo giá tăng dần để lấy giá thấp nhất
        }
    });

    // Nếu tìm thấy TuitionUnit cho năm cụ thể, trả về
    if (tuitionUnitsForYear.length > 0) {
        return tuitionUnitsForYear[0];
    }

    // Nếu không tìm thấy, tìm TuitionUnit mặc định (luôn hiệu lực)
    const defaultTuitionUnits = await prisma.tuitionUnit.findMany({
        where: {
            status: 'Active',
            unitType: 'Per Credit',
            effectiveDate: null,
            expirationDate: null // Luôn hiệu lực
        },
        orderBy: {
            amount: 'asc'
        }
    });

    // Trả về TuitionUnit mặc định nếu có
    return defaultTuitionUnits.length > 0 ? defaultTuitionUnits[0] : null;
}

// GET /api/tuition-reports/by-academic-year?academicYear=2024-2025
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const academicYear = searchParams.get('academicYear');

        if (!academicYear) {
            return NextResponse.json(
                { error: 'academicYear parameter is required' },
                { status: 400 }
            );
        }

        // Parse năm học (VD: "2024-2025" -> 2024)
        const yearMatch = academicYear.match(/^(\d{4})/);
        if (!yearMatch) {
            return NextResponse.json(
                { error: 'Invalid academic year format. Expected format: YYYY-YYYY' },
                { status: 400 }
            );
        }

        const yearStart = parseInt(yearMatch[1]);

        // Lấy TuitionUnit phù hợp
        const tuitionUnit = await getActiveTuitionUnit(yearStart);
        if (!tuitionUnit) {
            return NextResponse.json(
                { 
                    error: `Không tìm thấy đơn vị học phí phù hợp cho năm ${yearStart}. Vui lòng tạo đơn vị học phí với unitType="Per Credit" và status="Active". Bạn có thể chạy: node scripts/seed-tuition-units.js`,
                    academicYear,
                    yearStart
                },
                { status: 404 }
            );
        }

        const creditPrice = Number(tuitionUnit.amount);

        // Lấy tất cả các ngành
        const majors = await prisma.major.findMany({
            include: {
                faculty: {
                    include: {
                        school: {
                            include: {
                                university: true
                            }
                        }
                    }
                },
                curricula: {
                    where: {
                        academicYear: academicYear,
                        status: { in: ['Active', 'Draft'] } // Chỉ lấy CTĐT Active hoặc Draft
                    },
                    orderBy: {
                        totalCredits: 'asc' // Ưu tiên CTĐT có số tín chỉ ít hơn
                    }
                }
            },
            orderBy: {
                code: 'asc'
            }
        });

        // Tính học phí tối thiểu cho mỗi ngành
        const reportData = majors
            .filter(major => major.curricula.length > 0) // Chỉ lấy ngành có CTĐT
            .map(major => {
                // Lấy CTĐT có số tín chỉ ít nhất (học phí tối thiểu)
                const minCurriculum = major.curricula[0];
                const totalTuition = minCurriculum.totalCredits * creditPrice;

                return {
                    majorId: major.id,
                    majorCode: major.code,
                    majorName: major.name,
                    facultyName: major.faculty.name,
                    schoolName: major.faculty.school.name,
                    universityName: major.faculty.school.university.name,
                    curriculumId: minCurriculum.id,
                    curriculumCode: minCurriculum.code,
                    curriculumName: minCurriculum.name,
                    totalCredits: minCurriculum.totalCredits,
                    creditPrice: creditPrice,
                    totalTuition: totalTuition,
                    academicYear: academicYear,
                    tuitionUnitCode: tuitionUnit.code,
                    tuitionUnitName: tuitionUnit.name
                };
            })
            .sort((a, b) => a.totalTuition - b.totalTuition); // Sắp xếp theo học phí tăng dần

        return NextResponse.json({
            academicYear,
            yearStart,
            tuitionUnit: {
                id: tuitionUnit.id,
                code: tuitionUnit.code,
                name: tuitionUnit.name,
                amount: creditPrice,
                currency: tuitionUnit.currency,
                effectiveDate: tuitionUnit.effectiveDate,
                expirationDate: tuitionUnit.expirationDate
            },
            data: reportData,
            summary: {
                totalMajors: reportData.length,
                minTuition: reportData.length > 0 ? Math.min(...reportData.map(d => d.totalTuition)) : 0,
                maxTuition: reportData.length > 0 ? Math.max(...reportData.map(d => d.totalTuition)) : 0,
                averageTuition: reportData.length > 0
                    ? reportData.reduce((sum, d) => sum + d.totalTuition, 0) / reportData.length
                    : 0
            }
        });
    } catch (error) {
        console.error('Error generating tuition report by academic year:', error);
        return NextResponse.json(
            { error: 'Failed to generate tuition report' },
            { status: 500 }
        );
    }
}

